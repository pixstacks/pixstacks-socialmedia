import nodemailer from 'nodemailer';
export async function sendmail(params, smtp = null) {
    var transport = nodemailer.createTransport({
        host: smtp?.host ? (smtp?.host).trim() : "sandbox.smtp.mailtrap.io",
        port: smtp?.port ? smtp?.port : 2525,
        auth: {
            user: smtp?.username ? (smtp?.username).trim() : "e7204b46dc6169",
            pass: smtp?.password ? (smtp?.password).trim() : "07a2d802a4f1fe"
        },
    });
    const mailOptions = {
        from: smtp?.email ? String(smtp?.email).trim() : process.env.SUPPORT_EMAIL,
        to: params.email ? String(params.email).trim() : "",
        subject: params.subject || "No Subject",
        html: params.html || "<p>No Content</p>",
    };
    transport.sendMail(mailOptions, (error, info) => {
        console.log('info: ', info);
        if (error) {
            console.log('Error occurred:', error.message);
            return;
        }
    })
}

