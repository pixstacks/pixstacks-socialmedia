import React from "react";
import PropTypes from "prop-types";
import Skeleton from "./Skeleton";
import useStore from "@/store/useStore";

const Table = ({
  columns,
  data = [],
  onRowClick,
  newClass = "",
  state,
  setstate,
  pageClick,
  isLoading = false,
}) => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const { rowsPerPage = 10, total = 0, page = 1 } = state;
  const totalPages = Math.ceil(total / rowsPerPage);

  const handlePageChange = (pag) => {
    if (pag > 0 && pag <= totalPages) {
      setstate && setstate({
        ...state,
        page: pag,
      });
      pageClick && pageClick(pag);
    }
  };

  const getPaginationButtons = () => {
    const buttons = [];
    const maxButtons = 4;

    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) {
        buttons.push(
          <button
            key={i}
            className={`pxs_pagi_btn fs_12 fw_500 ${page === i ? "active" : ""
              }`}
            onClick={() => handlePageChange(i)}
          >
            {i}
          </button>
        );
      }
    } else {
      buttons.push(
        <button
          key="prev"
          className="pxs_pagi_btn fs_12 fw_500"
          disabled={page === 1}
          onClick={() => handlePageChange(page - 1)}
        >
          {words["Previous"] || "Previous"}
        </button>
      );

      if (page > 2) {
        buttons.push(
          <span key="left-ellipsis" className="pxs_ellipsis_btn fs_12 fw_500">
            ...
          </span>
        );
      }

      const start = Math.max(1, page - 1);
      const end = Math.min(totalPages, page + 1);

      for (let i = start; i <= end; i++) {
        buttons.push(
          <button
            key={i}
            className={`pxs_pagi_btn fs_12 fw_500 ${page === i ? "active" : ""
              }`}
            onClick={() => handlePageChange(i)}
          >
            {i}
          </button>
        );
      }

      if (page < totalPages - 1) {
        buttons.push(
          <span key="right-ellipsis" className="pxs_ellipsis_btn fs_12 fw_500">
            ...
          </span>
        );
      }

      buttons.push(
        <button
          key="next"
          className="pxs_pagi_btn fs_12 fw_500"
          disabled={page === totalPages}
          onClick={() => handlePageChange(page + 1)}
        >
          {words["Next"] || "Next"}
        </button>
      );
    }

    return buttons;
  };

  return (
    <>
      <div className={`pxs_table_wr ${newClass}`}>
        <table className="table">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index} className={column.className || ""}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              // Show 5 Skeleton rows when loading
              [...Array(5)].map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={columns.length} className="pxs_no_data">
                    <Skeleton />
                  </td>
                </tr>
              ))
            ) : data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={onRowClick ? "clickable-row" : ""}
                >
                  {columns.map((column, colIndex) => (
                    <td key={colIndex} className={column.className || ""}>
                      {column.render
                        ? column.render(row[column.accessor], row, rowIndex)
                        : row[column.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="pxs_no_data">
                  {words["No Data Available"] || "No Data Available"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Pagination Controls */}
      {total > rowsPerPage && (
        <div className="pxs_table_pagination">{getPaginationButtons()}</div>
      )}
    </>
  );
};

Table.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      header: PropTypes.string.isRequired,
      accessor: PropTypes.string.isRequired,
      render: PropTypes.func,
      className: PropTypes.string,
    })
  ).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  onRowClick: PropTypes.func,
  newClass: PropTypes.string,
  state: PropTypes.shape({
    rowsPerPage: PropTypes.number,
    total: PropTypes.number,
    page: PropTypes.number,
  }).isRequired,
  setstate: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

Table.defaultProps = {
  newClass: "",
  data: [],
  onRowClick: null,
  isLoading: false,
};

export default Table;
