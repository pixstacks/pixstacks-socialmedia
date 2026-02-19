"use client";
import React, { useEffect, useState } from "react";
import CustomSelect from "@/app/components/common/CustomSelect";
import Table from "@/app/components/common/Table";
import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import { formateDate } from "@/utils/helpers";
import Loader from "@/app/components/common/Loader";

const Subscribers = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [tableData, setTableData] = useState([]);
  const [isLoader, setIsLoader] = useState(true);
  const [isFetching, setisFetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });

  // Debounce search input
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setState((prev) => ({ ...prev, page: 1 }));
    }, 600);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  useEffect(() => {
    fetchSubscribers();
  }, [state.page, state.rowsPerPage, debouncedSearchTerm]);

  const fetchSubscribers = async () => {
    setisFetching(true);
    try {
      let url = `admin/getSubscribers?page=${state.page}&limit=${state.rowsPerPage}&keyword=${debouncedSearchTerm}`;
      const response = await callApi({ url, method: "GET" });
      if (response.status === 1 && Array.isArray(response.data)) {
        let data = response.data.map((d) => ({
          paymentType: d.paymentType,
          ...d.userId,
          ...d.planId,
          subscribeAt: d.createdAt,
        }));

        // console.log(data);
        setTableData(data);
        setState((prev) => ({ ...prev, total: response.totalRecords }));
      } else {
        setTableData([]);
      }
    } catch (err) {
      console.error("Failed to fetch subscribers", err);
      toast("Failed to fetch subscribers", false);
    } finally {
      setisFetching(false);
      setIsLoader(false);
    }
  };
  const handleRowsPerPageChange = (selectedOption) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: selectedOption.value,
      page: 1,
    }));
  };
  const handlePageChange = (newPage) => {
    if (newPage !== state.page) {
      setState((prev) => ({
        ...prev,
        page: newPage,
      }));
    }
  };

  const columns = [
    {
      header: words["S.No."] || "S.No.",
      accessor: "sno",
      className: "sno",
      render: (value, row, index) => <>{index + 1}</>,
    },
    {
      header: words["Plan Name"] || "Plan Name",
      accessor: "name",
      className: "name",
    },
    {
      header: words["Payer Email"] || "Payer Email",
      accessor: "email",
      className: "email",
    },
    {
      header: words["Payment Method"] || "Payment Method",
      accessor: "paymentType",
      className: "paymentType",
      render: (_, row) => (
        <button className={row.paymentType?.toLowerCase()}>
          {row.paymentType}
        </button>
      ),
    },
    {
      header: words["Plan Amount"] || "Plan Amount",
      accessor: "price",
      className: "price",
    },
    {
      header: words["Plan Interval"] || "Plan Interval",
      accessor: "interval_unit",
      className: "interval_unit",
    },
    {
      header: words["Subscribe At"] || "Subscribe At",
      accessor: "subscribeAt",
      className: "createdAt",
      render: (val) => <>{formateDate(val)}</>,
    },
  ];
  if (isLoader) return <Loader />;
  return (
    <div className="pxs_page_wrapper pxs_subscriber_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">
                {words["Subscribers"] || "Subscribers"} ({state.total})
              </h6>
              <div className="pxs_page_title_inner">
                <div className="pxs_main_input pxs_row_select">
                  <span className="fs_14 fw_400">
                    {words["Rows Per Page"] || "Rows Per Page"}
                  </span>
                  <CustomSelect
                    options={[
                      { label: "10", value: 10 },
                      { label: "20", value: 20 },
                      { label: "50", value: 50 },
                      { label: "100", value: 100 },
                    ]}
                    value={{
                      label: state.rowsPerPage.toString(),
                      value: state.rowsPerPage,
                    }}
                    onChange={handleRowsPerPageChange}
                    placeholder={words["Rows Per Page"] || "Rows Per Page"}
                    enableSearch={false}
                  />
                </div>
                <div className="pxs_main_input">
                  <input
                    className="fs_14 fw_400"
                    type="text"
                    placeholder={words["Search Here...."] || "Search Here...."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <span className="pxs_search">{svg.app.search}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-12">
            <Table
              newClass="pxs_subscriber_table"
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
  );
};

export default Subscribers;
