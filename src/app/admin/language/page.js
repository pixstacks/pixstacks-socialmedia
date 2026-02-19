"use client";
import React, { useState, useEffect } from "react";
import svg from "@/app/assets/icons/svg";
import CustomSelect from "@/app/components/common/CustomSelect";
import Table from "@/app/components/common/Table";
import { useSearchParams } from "next/navigation";
import { callApi, toast } from "@/utils/commanService";
import { LanguageWords } from "@/app/assets/data/language";

const Language = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [languageData, setLanguageData] = useState({ words: {} });
  let words = languageData?.words ? languageData?.words : {};
  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });
  const searchParams = useSearchParams();
  const languageId = searchParams.get("id");
  const [tableData, setTableData] = useState(LanguageWords);
  const getLanguageSettings = async () => {
    try {
      let resp = await callApi({
        method: "GET",
        url: `admin/getLanguageById?languageId=${languageId}`,
      });

      if (resp && resp.data && resp.data.words) {
        const { words } = resp.data;
        const updatedTableData = tableData.map((item) => ({
          ...item,
          value: words[item.key] ? words[item.key] : item.value,
        }));

        console.log("Updated Table Data:", updatedTableData);

        setLanguageData(resp.data);
        setTableData(updatedTableData);
      } else {
        console.log("API Response doesn't contain words", resp);
      }
    } catch (err) {
      console.log("Error in getLanguageSettings:", err);
    }
  };

  useEffect(() => {
    getLanguageSettings();
  }, []);

  const filteredData = tableData.filter(
    (item) =>
      item.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    (state.page - 1) * state.rowsPerPage,
    state.page * state.rowsPerPage
  );

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      total: filteredData.length,
    }));
  }, [searchTerm, tableData]);

  const handleTableRow = (selectedOption) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: selectedOption.value,
      page: 1,
    }));
  };

  const handleSaveWords = async (index) => {
    try {
      const { key, value } = paginatedData[index];

      const resp = await callApi({
        method: "POST",
        url: `admin/addKeyToLanguage`,
        data: {
          languageId,
          key,
          value,
        },
      });

      if (resp.status === 1) {
        toast(key + " Word saved successfully!", true);
      } else {
        toast(resp.message || "Failed to save word", false);
      }
    } catch (error) {
      console.error("Error saving word:", error);
      toast("Something went wrong while saving the word", false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setState((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    if (newPage !== state.page) {
      setState((prevState) => ({
        ...prevState,
        page: newPage,
      }));
    }
  };

  const handleSaveAllWords = async () => {
    try {
      setIsLoading(true);

      // Prepare the words object
      const wordsToSave = {};
      tableData.forEach(({ key, value }) => {
        wordsToSave[key] = value;
      });

      const resp = await callApi({
        method: "POST",
        url: `admin/addKeyToLanguage`,
        data: {
          languageId,
          words: wordsToSave,
          updateType: "All",
        },
      });

      if (resp.status === 1) {
        toast("All words saved successfully!", true);
      } else {
        toast(resp.message || "Failed to save words", false);
      }
    } catch (error) {
      console.error("Error saving all words:", error);
      toast("Something went wrong while saving all words", false);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    {
      header: "S.No.",
      accessor: "sno",
      className: "sno",
      render: (value, row, index) => (
        <span className="fs_14 fw_400">
          {(state.page - 1) * 10 + index + 1}
        </span>
      ),
    },
    { header: "Key", accessor: "key", className: "key" },
    {
      header: "Value",
      accessor: "value",
      className: "value",
      render: (value, row) => (
        <div className="pxs_main_input">
          <input
            className="fs_14 fw_400"
            type="text"
            value={row.value}
            placeholder="Enter Value"
            onChange={(e) => {
              const updated = tableData.map((item) =>
                item.key === row.key ? { ...item, value: e.target.value } : item
              );
              setTableData(updated);
            }}
          />
        </div>
      ),
    },
    {
      header: "Action",
      accessor: "action",
      className: "action",
      render: (value, row, index) => (
        <>
          <button onClick={() => handleSaveWords(index)}>
            {svg.app.floppy}
          </button>
          {/* <button onClick={() => handleDeleteUser(row)}>
            {svg.app.delete}
          </button> */}
        </>
      ),
    },
  ];

  return (
    <div className="pxs_page_wrapper pxs_language_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">Translate Language</h6>
              <div className="pxs_page_title_inner">
                <div className="pxs_main_input pxs_row_select">
                  <span className="fs_14 fw_400">Rows Per Page</span>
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
                    onChange={handleTableRow}
                    placeholder="Rows Per Page"
                    enableSearch={false}
                  />
                </div>
                <div className="pxs_main_input">
                  <input
                    className="fs_14 fw_400"
                    type="text"
                    placeholder="Search Here..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                  <span className="pxs_search">{svg.app.search}</span>
                </div>

                <button
                  className="pxs_btn fs_14 fw_400"
                  onClick={handleSaveAllWords}
                >
                  <span>{svg.app.plus}</span>Save Words
                </button>
              </div>
            </div>
          </div>

          <div className="col-12">
            <Table
              newClass="pxs_translate_table"
              columns={columns}
              data={paginatedData}
              state={state}
              setstate={setState}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Language;
