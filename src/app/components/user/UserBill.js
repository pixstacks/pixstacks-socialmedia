import React, { useState } from "react";
import svg from "@/app/assets/icons/svg";
import Table from "../common/Table";
import Modal from "../common/Modal";
import BillingInvoice from "../common/BilllingInvoice";

const UserBill = ({
  data,
  state,
  setState,
  isLoading,
  searchTerm,
  setSearchTerm,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const handlePageChange = (newPage) => {
    setState((prev) => ({ ...prev, page: newPage }));
  };

  const handleViewInvoice = (invoiceData) => {
    setPreviewInvoice(invoiceData);
    setIsModalOpen(true);
  };

  const columns = [
    { header: "S.No.", accessor: "sno", className: "sno" },
    {
      header: "Transaction ID",
      accessor: "transaction",
      className: "transaction",
    },
    { header: "Plan", accessor: "plan", className: "plan" },
    {
      header: "Purchase Date",
      accessor: "purchaseDate",
      className: "purchaseDate",
    },
    { header: "Expiry Date", accessor: "expDate", className: "expDate" },
    { header: "Amount", accessor: "amount", className: "amount" },
    {
      header: "Actions",
      accessor: "actions",
      className: "action",
      render: (value, row) => (
        <button onClick={() => handleViewInvoice(row.invoiceData)}>
          {svg.app.vieweye}
          <p className="pxs_tt">View Invoice</p>
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="pxs_section_box pxs_billing_wrapper">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_16 fw_700">Billing</h6>
              <div className="pxs_page_title_inner">
                <div className="pxs_main_input">
                  <input
                    className="fs_14 fw_400"
                    placeholder="Search Here..."
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setState((prev) => ({ ...prev, page: 1 }));
                      setSearchTerm(e.target.value);
                    }}
                  />
                  <span className="pxs_search">{svg.app.search}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-12">
            <Table
              newClass="pxs_billing_table"
              columns={columns}
              data={data}
              state={state}
              setState={setState}
              onPageChange={handlePageChange}
              totalPages={Math.ceil(state.total / state.rowsPerPage)}
              isLoading={isLoading}
            />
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

export default UserBill;
