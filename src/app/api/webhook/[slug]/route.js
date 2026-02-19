import invoiceModel from "@/models/invoiceModel";
import { NextResponse } from "next/server";
import userModel from "@/models/userModel";
import paymentCredentialModel from "@/models/paymentCredentialModel";
import axios from "axios";
import tempModel from "@/models/tempModel";
import errorLogModel from "@/models/errorLogModel";
import dbConnect from "@/lib/db";
import planModel from "@/models/planModel";

export async function POST(request, { params }) {
    await dbConnect()

    let slug = await params;
    slug = slug.slug;
    let responseData;
    try {
        if (slug === "razorpay") {
            responseData = await razorpayWebhook(request);
        } else if (slug === "stripe") {
            responseData = await stripeWebhook(request);
        } else if (slug === "paypal") {
            responseData = await paypalWebhook(request);
        } else {
            responseData = { error: "route not found" };
        }
        return new NextResponse(JSON.stringify(responseData), {
            status: 200,
            headers: {
                "Access-Control-Allow-Origin": "*", // Replace with specific domain if needed
                "Content-Type": "application/json",
            },
        });
    } catch (error) {
        await errorLogModel.create({
            source: "Payment error",
            error: error?.message || "Invalid JSON",
            data: { error },
        });
        console.error("Payment error", error);
        return new NextResponse(JSON.stringify({ error: "false" }), {
            status: 500,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Content-Type": "application/json",
            },
        });
    }
}

const razorpayWebhook = async (req) => {
    try {
        const { event, payload } = await req.json();
        console.dir(event, { depth: null });
        if (event === "subscription.charged") {
            const payment = payload.payment?.entity;
            const { id: subscriptionId, current_start, current_end } = payload.subscription.entity;
            const { id: paymentId } = payload.payment.entity;
            if (!payment || payment.status !== "captured") {
                console.log("Payment not captured or missing.");
                return { status: 0, message: "Payment not successful." };
            }
            const user = await userModel.findOne({ subscription: subscriptionId });
            const startDate = current_start ? new Date(current_start * 1000) : null;
            const endDate = current_end ? new Date(current_end * 1000) : null;
            if (!user) {
                await tempModel.create({
                    key: subscriptionId,
                    data: {
                        purchaseDate: startDate,
                        renewalDate: endDate,
                        status: "Active"
                    }
                })
                return { status: true, message: "Invoice handled" };
            }
            if (user?.isfirstWebhook == false) {
                let invoice = {
                    userId: user._id,
                    planDetails: user.planDetails,
                    paymentType: "razorpay",
                    name: user.name,
                    email: user.email,
                    type: "user-subscription",
                    subscription: subscriptionId,
                    transactionsDetails: {
                        razorpay_payment_id: paymentId,
                        razorpay_subscription_id: subscriptionId
                    },
                    transactionId: paymentId
                }
                let createdInvoice = await invoiceModel.create(invoice);
            }
            const planDetails = await planModel.findById(user.planId).lean();
            const balance = {
                integration: planDetails?.total_integration || 0,
                post: planDetails?.total_post || 0,
                design: planDetails?.total_design || 0,
                credit: planDetails?.total_credit || 0
            }
            const updatedUser = await userModel.findByIdAndUpdate(
                user._id,
                {
                    $set: {
                        isfirstWebhook: false,
                        planDetails: {
                            paymentType: "razorpay",
                            purchaseDate: startDate,
                            renewalDate: endDate,
                        },
                        balance,
                        subscriptionStatus: "Active"
                    },
                }
            );
            return { status: 1, message: "Subscription payment processed." };
        }
        if (event === "subscription.cancelled") {
            console.dir(payload, { depth: null });
            const { id: subscriptionId } = payload.subscription.entity;
            console.log("subscription.cancelled", subscriptionId)
            const user = await userModel.findOne({ subscription: subscriptionId });
            if (!user) {
                return { status: 0, message: "User not found for subscription event." };
            }
            let updatedUserData = await userModel.findByIdAndUpdate(
                user._id,
                {
                    $set: {
                        subscriptionStatus: "Cancelled"
                    },
                },
                { new: true }
            );
            return { status: 1, message: `Subscription status changed: ${event}` };
        }
        if (event === "subscription.updated") {
            cosnole.dir(payload, { depth: null });
        }
        return { status: 0, message: "Webhook event not handled." };
    } catch (e) {
        console.error("Razorpay Webhook Error:", e);
        return { status: 0, message: "Internal webhook handler error." };
    }
};

const stripeWebhook = async (req) => {
    try {
        const event = await req.json();
        console.dir(event.type, { depth: null });
        if (event.type === "customer.subscription.updated") {
            // await handleStripePaymentUpdate(event.data.object);
            return { status: true, message: "Subscription updated" };
        } else if (event.type === "customer.subscription.deleted") {
            console.dir(event, { depth: null });
            await cancelpayment(event.data.object);
            return { status: true, message: "Subscription cancelled" };
        } else if (event.type === "invoice.payment_succeeded") {
            console.dir(event, { depth: null });
            handleStripePaymentSuccess(event.data.object);
            return { status: true, message: "Invoice paid handled" };
        } else {
            return { status: true, message: "Event type not handled" };
        }
    } catch (e) {
        return { status: 200, message: e.message || "Internal error" };
    }
};



const cancelpayment = async (data) => {
    try {
        if (data && data.id) {
            const user = await userModel.findOne({ subscription: data.id });
            if (!user) {
                return { status: 0, message: "User not found for subscription event." };
            }
            await userModel.findByIdAndUpdate(
                user._id,
                {
                    $set: {
                        subscriptionStatus: "Cancelled"
                    },
                },
                { new: true }
            );
        }
        return { status: true, message: "Payment updated" };
    } catch (e) {
        console.log(e, "e");
    }
};
const handleStripePaymentSuccess = async (eventData) => {
    try {
        const subscriptionId = eventData.subscription;
        const chargeId = eventData.charge;
        console.dir(eventData, { depth: null });

        const account = await paymentCredentialModel.findOne({ type: "stripe" });
        if (!account) {
            return { status: false, message: "Stripe credentials missing" };
        }

        const stripe = require("stripe")(account.secret_key);
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const startDate = new Date(subscription.created * 1000);
        const endDate = new Date(subscription.current_period_end * 1000);
        const user = await userModel.findOne({ subscription: subscriptionId });
        const transactionsDetails = {
            transactionId: chargeId,
            price: eventData.amount / 100
        };
        if (user) {
            if (user?.isfirstWebhook == false) {
                let invoice = {
                    userId: user._id,
                    planDetails: user.planDetails,
                    paymentType: "stripe",
                    name: user.name,
                    email: user.email,
                    type: "user-subscription",
                    subscription: subscriptionId,
                    transactionsDetails,
                    transactionId: chargeId
                };
                await invoiceModel.create(invoice);
            }
            const planDetails = await planModel.findById(user.planId).lean();
            const balance = {
                integration: planDetails?.total_integration || 0,
                post: planDetails?.total_post || 0,
                design: planDetails?.total_design || 0,
                credit: planDetails?.total_credit || 0
            }
            // Update user data
            await userModel.findByIdAndUpdate(user._id, {
                $set: {
                    isfirstWebhook: false,
                    planDetails: {
                        paymentType: "stripe",
                        purchaseDate: startDate,
                        renewalDate: endDate,
                    },
                    balance,
                    subscriptionStatus: "Active"
                }
            });
            return { status: true, message: "Stripe invoice handled" };
        } else {
            // No user found, store in temp
            await tempModel.create({
                key: subscriptionId,
                data: {
                    purchaseDate: startDate,
                    renewalDate: endDate,
                    status: "Active",
                    transactionId: chargeId,
                    price: eventData.amount / 100
                }
            });
            return { status: true, message: "Stored in temp as fallback" };
        }
    } catch (err) {
        console.error("Error in handleStripePaymentSuccess:", err);
        return {
            status: false,
            message: err.message || "Error processing Stripe payment success"
        };
    }
};

const handleStripePaymentUpdate = async (eventData) => {
    try {
        const subscriptionId = eventData.id;
        const currentPeriodStart = new Date();
        const currentPeriodEnd = new Date(eventData.current_period_end * 1000);

        const stripeStatus = eventData.status;

        const latestInvoice = eventData.latest_invoice;
        let transactionId = null;
        let price = null;

        const account = await paymentCredentialModel.findOne({ type: "stripe" });
        if (!account) {
            return { status: false, message: "Stripe credentials missing" };
        }

        const stripe = require("stripe")(account.secret_key);

        if (latestInvoice) {
            const invoice = await stripe.invoices.retrieve(latestInvoice);
            if (invoice?.charge) {
                transactionId = invoice.charge;
                price = invoice.amount_paid / 100;
            }
        }

        // Find user with this subscription
        const user = await userModel.findOne({ subscription: subscriptionId });

        if (user) {
            // Create invoice only if NOT first webhook
            if (user.isfirstWebhook === false && transactionId && price) {
                await invoiceModel.create({
                    userId: user._id,
                    planDetails: user.planDetails,
                    paymentType: "stripe",
                    name: user.name,
                    email: user.email,
                    type: "user-subscription",
                    subscription: subscriptionId,
                    transactionsDetails: { transactionId, price },
                    transactionId
                });
            }
            const planDetails = await planModel.findById(user.planId).lean();
            const balance = {
                integration: planDetails?.total_integration || 0,
                post: planDetails?.total_post || 0,
                design: planDetails?.total_design || 0,
                credit: planDetails?.total_credit || 0
            }
            // Update user subscription data
            await userModel.findByIdAndUpdate(user._id, {
                $set: {
                    isfirstWebhook: false,
                    planDetails: {
                        paymentType: "stripe",
                        purchaseDate: currentPeriodStart,
                        renewalDate: currentPeriodEnd,
                    },
                    balance,
                    subscriptionStatus: stripeStatus === "active" ? "Active" : stripeStatus
                }
            });

            return { status: true, message: "Stripe subscription updated" };
        }

        // No user found → store in temp
        await tempModel.create({
            key: subscriptionId,
            data: {
                purchaseDate: currentPeriodStart,
                renewalDate: currentPeriodEnd,
                status: stripeStatus,
                transactionId,
                price
            }
        });

        return { status: true, message: "Stored in temp as fallback (update)" };

    } catch (err) {
        console.error("Error in handleStripePaymentUpdate:", err);
        return {
            status: false,
            message: err.message || "Error processing Stripe subscription update"
        };
    }
};



const createToken = async (PAYPAL_CLIENT_ID, PAYPAL_SECRET_KEY) => {
    try {
        const response = await axios.post(
            `${process.env.PAYPAL_URL}/v1/oauth2/token`,
            'grant_type=client_credentials',
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Basic ${Buffer.from(PAYPAL_CLIENT_ID + ":" + PAYPAL_SECRET_KEY).toString('base64')}`,
                },
            }
        );
        const accessToken = response.data.access_token;
        return accessToken;
    } catch (error) {
        throw error;
    }
};

const paypalWebhook = async (req) => {
    console.dir({ r: "req", req }, { depth: "full" });

    const rawBody = await req.text();  // read as text first
    console.dir({ r: "rawBody", rawBody }, { depth: "full" });

    try {
        console.log("Raw webhook payload:", rawBody);
        let data;
        try {
            data = JSON.parse(rawBody);      // parse JSON explicitly
        } catch (jsonError) {
            console.error("Invalid JSON received:", jsonError);
            return { status: 0, message: "Invalid JSON payload" };
        }
        console.dir(data, { depth: "full" });
        const eventType = data.event_type;
        // Handle subscription cancellation
        if (eventType === "BILLING.SUBSCRIPTION.CANCELLED") {
            const user = await userModel.findOne({ subscription: data.resource.id });
            if (!user) {
                return { status: 0, message: "User not found for subscription event." };
            }
            await userModel.findByIdAndUpdate(user._id, {
                $set: { subscriptionStatus: "Cancelled" },
            });
            return { status: 1, message: "Subscription cancelled" };
        }
        // Handle completed payment
        if (eventType === "PAYMENT.SALE.COMPLETED") {
            const billingAgreementId = data.resource.billing_agreement_id;
            const transactionId = data.resource.id;
            const transactionAmount = data.resource.amount?.total;
            // Get PayPal credentials and access token
            const account = await paymentCredentialModel.findOne({ type: "paypal" });
            if (!account) return { status: 0, message: "PayPal credentials missing" };
            const accessToken = await createToken(account.client_id, account.secret_key);
            const response = await axios.get(
                `${process.env.PAYPAL_URL}/v1/billing/subscriptions/${billingAgreementId}`,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            const renewalDate = new Date(response.data.billing_info.next_billing_time);
            const user = await userModel.findOne({ subscription: billingAgreementId });

            if (user) {
                const transactionsDetails = {
                    transactionId,
                    price: transactionAmount,
                };
                if (user?.isfirstWebhook == false) {
                    // Create new invoice
                    const invoice = {
                        userId: user._id,
                        planDetails: user.planDetails,
                        paymentType: "paypal",
                        name: user.name,
                        email: user.email,
                        type: "user-subscription",
                        subscription: billingAgreementId,
                        transactionsDetails,
                        transactionId,
                    };
                    await invoiceModel.create(invoice);
                } else {
                    // Update latest invoice
                    await invoiceModel.findOneAndUpdate(
                        { userId: user._id },
                        {
                            $set: {
                                transactionId,
                                "transactionsDetails.transactionId": transactionId,
                                "transactionsDetails.price": transactionAmount,
                            }
                        },
                        { sort: { createdAt: -1 }, new: true }
                    );
                }
                const planDetails = await planModel.findById(user.planId).lean();
                const balance = {
                    integration: planDetails?.total_integration || 0,
                    post: planDetails?.total_post || 0,
                    design: planDetails?.total_design || 0,
                    credit: planDetails?.total_credit || 0
                }
                // Update user
                await userModel.findByIdAndUpdate(user._id, {
                    $set: {
                        planDetails: {
                            paymentType: "paypal",
                            purchaseDate: new Date(),
                            renewalDate,
                        },
                        balance,
                        subscriptionStatus: "Active",
                    }
                });
                return { status: true, message: "Payment handled" };
            } else {
                // No user found, store in temp
                await tempModel.create({
                    key: billingAgreementId,
                    data: {
                        purchaseDate: new Date(),
                        renewalDate,
                        status: "Active",
                        transactionId,
                        price: transactionAmount,
                    }
                });
                return { status: true, message: "Invoice saved in temp" };
            }
        }
        return { status: 1, message: "Unhandled webhook event" };
    } catch (error) {
        console.error("Webhook processing error:", error);
        await errorLogModel.create({
            source: "paypalWebhook",
            error: error?.message || "Invalid JSON",
            meta: { rawBody },
            data: { error },
        });
        return { status: 1, message: "Internal error" };
    }
};
