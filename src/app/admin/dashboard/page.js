"use client";
import { useEffect, useState } from "react";
import useStore from "@/store/useStore";
import Loader from "@/app/components/common/Loader";
import svg from "@/app/assets/icons/svg";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import AdminChart from "@/app/components/admin/AdminChart";
import { callApi, toast } from "@/utils/commanService";
import Link from "next/link";
import Table from "@/app/components/common/Table";

const AdminDashboard = () => {
  const { userdata, selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({});
  const [transactionData, setTransactionData] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState([]);
  useEffect(() => {
    if (userdata?.role === "Admin") {
      getAdminAnalytics();
      fetchTransactions();
    }
  }, [userdata]);

  const getAdminAnalytics = async () => {
    try {
      let response = await callApi({
        method: "get",
        url: "admin/dashboard",
      });
      if (response.data) {
        const transformedChart = response.data.chart?.map((item) => ({
          month: item.month,
          users: item["user Registrastion"] || 0,
          revenue: item["Total revenue"] || 0,
        }));
        setAnalytics({
          ...response.data,
          chart: transformedChart,
        });
      }
    } catch (error) {
      console.error("Failed to fetch", error);
    } finally {
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const url = `admin/gettransactionList?page=1&limit=5`;

      const response = await callApi({ url, method: "GET" });

      if (response.status === 1 && Array.isArray(response.data)) {
        // Format for transactions table
        const transactions = response.data.map((txn) => ({
          trxCode: txn?.subscription || "-",
          purchaseDate: txn?.planDetails?.purchaseDate || "-",
          paymentType: txn?.paymentType || "-",
          plantype: txn?.planDetails?.interval_unit || "-",
        }));

        const subscriptions = response.data.map((txn) => {
          const expDateStr = txn?.planDetails?.expDate;
          const expDate = expDateStr ? new Date(expDateStr) : null;
          const today = new Date();

          let status = "Unknown";
          if (expDate) {
            status = expDate < today ? "expired" : "running";
          }

          return {
            subCode: txn?.subscription || "-",
            expDate: expDateStr || "-",
            status,
            amt: `$${txn?.planDetails?.price}` || "-",
            plantype: txn?.planDetails?.interval_unit || "-",
          };
        });

        setTransactionData(transactions);
        setSubscriptionData(subscriptions);
      } else {
        setTransactionData([]);
        setSubscriptionData([]);
        toast("No transactions found", false);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast("Failed to fetch transactions", false);
      setTransactionData([]);
      setSubscriptionData([]);
    } finally {
      setLoading(false);
    }
  };

  const transactionColumns = [
    { header: "TRX Code", accessor: "trxCode", className: "trxcode" },
    { header: "Date", accessor: "purchaseDate", className: "purchaseDate" },
    {
      header: "Payment Type",
      accessor: "paymentType",
      className: "paymentType",
    },
    { header: "Purchase Plan", accessor: "plantype", className: "plantype" },
  ];

  const subscriptionColumns = [
    { header: "TRX Code", accessor: "subCode", className: "subCode" },
    { header: "Expired In", accessor: "expDate", className: "expDate" },
    {
      header: "Status",
      accessor: "status",
      className: "status",
      render: (value, row) => <span className={row.status}>{row.status}</span>,
    },
    { header: "Payment Amount", accessor: "amt", className: "amt" },
    { header: "Purchase Plan", accessor: "plantype", className: "plantype" },
  ];

  if (loading) return <Loader />;

  return (
    <div className={`pxs_page_wrapper pxs_${userdata?.role}dashboard_wrapper`}>
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">
                {words["Dashboard"] || "Dashboard"}
              </h6>
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_overview_list">
              <Swiper
                modules={[Autoplay]}
                slidesPerView={1}
                spaceBetween={20}
                loop={true}
                autoplay={{
                  delay: 0,
                  disableOnInteraction: false,
                }}
                speed={3000}
                grabCursor={true}
                breakpoints={{
                  480: { slidesPerView: 2 },
                  768: { slidesPerView: 3 },
                  1300: { slidesPerView: 4 },
                  1600: { slidesPerView: 5 },
                }}
              >
                {[
                  {
                    name: words["Registrations"] || "Registrations",
                    class: "registrations",
                    icon: svg.app.total_register,
                    count: analytics.totalRegistrations || 0,
                  },
                  {
                    name: words["Active Users"] || "Active Users",
                    class: "active_users",
                    icon: svg.app.active_account,
                    count: analytics.totalActive || 0,
                  },
                  {
                    name: words["In Active Users"] || "In Active Users",
                    class: "deactivate_users",
                    icon: svg.app.inactive_account,
                    count: analytics.totalDeactive || 0,
                  },
                  {
                    name: words["This Month Revenue"] || "This Month Revenue",
                    class: "total_income",
                    icon: svg.app.total_income,
                    count: "$" + (analytics.totalRevenueThisMonth || 0),
                  },
                  {
                    name: words["Total Revenue"] || "Total Revenue",
                    class: "total_revenue",
                    icon: svg.app.revenue,
                    count: "$" + (analytics.totalRevenueAllTime || 0),
                  },
                ].map((overview, index) => (
                  <SwiperSlide key={index}>
                    <div className="pxs_overview_box">
                      <div className="pxs_overview_icon">
                        <span className={overview.class}>{overview.icon}</span>
                      </div>
                      <div className="pxs_overview_text">
                        <h5 className="fs_18 fw_800">{overview.count || 0}</h5>

                        <p className="fs_14 fw_400">{overview.name}</p>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="pxs_section_box pxs_admin_chart">
              <AdminChart
                title={words["User Registration"] || "User Registration"}
                data={analytics.chart}
                dataKey="users"
                color="#A965FF"
              />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="pxs_section_box pxs_admin_chart">
              <AdminChart
                title={words["Total Revenue"] || "Total Revenue"}
                data={analytics.chart}
                dataKey="revenue"
                color="#FC2773"
              />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="pxs_section_box pxs_dashboard_transBox">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_sec_title">
                    <h6 className="fs_16 fw_600">Latest Transaction Log</h6>
                    <Link
                      href="/admin/transactions"
                      className="pxs_btn fs_14 fw_400"
                    >
                      View All Transaction
                    </Link>
                  </div>
                </div>
                <div className="col-12">
                  <Table
                    columns={transactionColumns}
                    data={transactionData}
                    isLoading={loading}
                    newClass="pxs_trans_table"
                    state={{
                      rowsPerPage: 10,
                      total: transactionData.length,
                      page: 1,
                    }}
                    setstate={() => { }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="pxs_section_box pxs_dashboard_transBox">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_sec_title">
                    <h6 className="fs_16 fw_600">Latest Subscription Log</h6>
                    <Link
                      href="/admin/subscribers"
                      className="pxs_btn fs_14 fw_400"
                    >
                      View All Subscription
                    </Link>
                  </div>
                </div>
                <div className="col-12">
                  <Table
                    columns={subscriptionColumns}
                    data={subscriptionData}
                    isLoading={loading}
                    newClass="pxs_subscri_table"
                    state={{
                      rowsPerPage: 10,
                      total: subscriptionData.length,
                      page: 1,
                    }}
                    setstate={() => { }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
