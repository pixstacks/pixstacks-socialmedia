"use client";
import React, { useState, useEffect } from "react";
import Table from "@/app/components/common/Table";
import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import CustomSelect from "@/app/components/common/CustomSelect";
import useStore from "@/store/useStore";
import Modal from "@/app/components/common/Modal";
import BillingInvoice from "@/app/components/common/BilllingInvoice";
import Loader from "@/app/components/common/Loader";

const Transactions = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [isLoader, setIsLoader] = useState(true);
  const [isFetching, setisFetching] = useState(false);
  const [keyWordInput, setKeyWordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [interval_unit, setInterval_unit] = useState("");
  const [tableData, setTableData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [revenues, setRevenues] = useState({
    total: 0,
    today: 0,
    week: 0,
    month: 0,
  });
  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      setKeyword(keyWordInput);
      setState((prev) => ({ ...prev, page: 1 }));
    }, 600);
    return () => clearTimeout(delaySearch);
  }, [keyWordInput]);

  useEffect(() => {
    fetchTransactions();
  }, [interval_unit, state.page, state.rowsPerPage, keyword]);

  const fetchTransactions = async () => {
    setisFetching(true);
    try {
      let url = `admin/gettransactionList?page=${state.page}&limit=${state.rowsPerPage}&keyword=${keyword}`;
      if (interval_unit?.value) url += `&interval_unit=${interval_unit?.value}`;

      const response = await callApi({ url, method: "GET" });

      if (response.status === 1 && Array.isArray(response.data)) {
        const data = response.data.map((txn, index) => ({
          sno: index + 1 + (state.page - 1) * state.rowsPerPage,
          userName: txn?.userdata?.name || "No User Name",
          userEmail: txn?.userdata?.email || "No Email",
          name: txn?.planDetails?.name || "No Name",
          interval_unit: txn?.planDetails?.interval_unit || "N/A",
          price: txn?.planDetails?.price ? `$${txn.planDetails.price}` : "0",
          invoiceData: txn,
        }));

        setTableData(data);
        setState((prev) => ({
          ...prev,
          total: response.totalRecords || 0,
        }));

        setRevenues({
          total: response.revenues?.total || 0,
          today: response.revenues?.today || 0,
          week: response.revenues?.week || 0,
          month: response.revenues?.month || 0,
        });
      } else {
        setTableData([]);
        setRevenues({ total: 0, today: 0, week: 0, month: 0 });
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast("Failed to fetch transactions", false);
      setRevenues({ total: 0, today: 0, week: 0, month: 0 });
    } finally {
      setisFetching(false);
      setIsLoader(false);
    }
  };

  const handleTableRow = (selectedOption) =>
    setState({ ...state, rowsPerPage: selectedOption.value, page: 1 });

  const handlePageChange = (newPage) =>
    newPage !== state.page && setState({ ...state, page: newPage });

  const handleSearchChange = (e) => setKeyWordInput(e.target.value);

  const handleFilter = (selectedOption) => setInterval_unit(selectedOption);

  const handleViewInvoice = (invoiceData) => {
    setPreviewInvoice(invoiceData);
    setIsModalOpen(true);
  };

  const revenueItems = [
    { key: "total", label: "Total" },
    { key: "today", label: "Today" },
    { key: "week", label: "This Week" },
    { key: "month", label: "This Month" },
  ];

  const columns = [
    { header: words["S.No."] || "S.No.", accessor: "sno", className: "sno" },
    {
      header: words["Users"] || "Users",
      accessor: "userName",
      className: "email",
      render: (_, row) => (
        <>
          <p className="fw_700 name">{row.userName}</p>
          <p>{row.userEmail}</p>
        </>
      ),
    },
    {
      header: words["Plan Name"] || "Plan Name",
      accessor: "name",
      className: "name",
    },
    {
      header: words["Plan Price"] || "Plan Price",
      accessor: "price",
      className: "price",
    },
    {
      header: words["Interval"] || "Interval",
      accessor: "interval_unit",
      className: "interval_unit",
      render: (_, row) => <button>{row.interval_unit}</button>,
    },
    {
      header: words["Actions"] || "Actions",
      accessor: "action",
      className: "action",
      render: (_, row) => (
        <button onClick={() => handleViewInvoice(row.invoiceData)}>
          {svg.app.vieweye}
          <p className="pxs_tt">View Invoice</p>
        </button>
      ),
    },
  ];

  if (isLoader) return <Loader />;

  return (
    <>
      <div className="pxs_page_wrapper pxs_transactions_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["Transactions"] || "Transactions"} ({state.total})
                </h6>
                <div className="pxs_page_title_inner">
                  <div className="pxs_main_input pxs_row_select">
                    <span className="fs_14 fw_400">
                      {words["Rows Per Page"] || "Rows Per Page"}
                    </span>
                    <CustomSelect
                      options={[10, 20, 50, 100].map((val) => ({
                        label: val.toString(),
                        value: val,
                      }))}
                      value={{
                        label: state.rowsPerPage.toString(),
                        value: state.rowsPerPage,
                      }}
                      onChange={handleTableRow}
                      enableSearch={false}
                    />
                  </div>
                  <div className="pxs_main_input">
                    <CustomSelect
                      options={[
                        { label: "Month", value: "month" },
                        { label: "Year", value: "year" },
                      ]}
                      value={interval_unit}
                      onChange={handleFilter}
                      placeholder={words["Filter"] || "Filter"}
                      enableSearch={false}
                    />
                  </div>
                  <div className="pxs_main_input">
                    <input
                      type="text"
                      placeholder={words["Search Here...."] || "Search Here..."}
                      value={keyWordInput}
                      onChange={handleSearchChange}
                      className="fs_14 fw_400"
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                </div>
              </div>
            </div>

            {revenueItems.map((item) => (
              <div key={item.key} className="col-lg-3 col-md-4 col-sm-6">
                <div className="pxs_revenue_box">
                  <div className="pxs_revenue_icon">
                    <span className={`${item.key}_revenue`}>
                      {svg.app.revenue}
                    </span>
                  </div>
                  <div className="pxs_revenue_text">
                    <h5 className="fs_18 fw_800">
                      ${revenues[item.key]?.toFixed(2)}
                    </h5>
                    <p className="fs_14 fw_400">
                      {words[`${item.label} Revenue`] ||
                        `${item.label} Revenue`}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="col-12">
              <Table
                newClass="pxs_transactions_table"
                columns={columns}
                data={tableData}
                state={state}
                setstate={setState}
                onPageChange={handlePageChange}
                totalPages={Math.ceil(state.total / state.rowsPerPage)}
                isLoading={isFetching}
              />
            </div>
          </div>
        </div>
      </div>

      <Modal
        newClass="pxs_invoice_modal"
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPreviewInvoice(null);
        }}
      >
        <BillingInvoice invoiceData={previewInvoice} />
      </Modal>
    </>
  );
};

export default Transactions;
