import React, { useRef } from "react";

const BillingInvoice = ({ invoiceData }) => {
  console.log("invoiceData", invoiceData);

  const printRef = useRef();

  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const printWindow = window.open("", "_blank", "width=800,height=600");

    printWindow.document.open();
    printWindow.document.write(`
    <html>
      <head>
        <title>Invoice - ${invoiceData?._id ?? "Invoice"}</title>
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: 'Be Vietnam Pro", sans-serif;
            margin: 0;
            padding: 50px;
          }
          #print-container {
            margin-top: 30px;
          }
        </style>
      </head>
      <body>
        <div id="print-container">
          ${printContent}
        </div>
        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            };
          };
        </script>
      </body>
    </html>
  `);
    printWindow.document.close();
  };

  return (
    <div>
      <div ref={printRef} width="100%">
        <table
          width="100%"
          border={0}
          cellPadding={0}
          cellSpacing={0}
          align="center"
        >
          <tbody>
            <tr>
              <td>
                <table
                  width="100%"
                  border={0}
                  cellPadding={0}
                  cellSpacing={0}
                  align="center"
                  className="fullTable"
                  bgcolor="#ffffff"
                  style={{ borderRadius: "10px 10px 0 0" }}
                >
                  <tbody>
                    <tr>
                      <td>
                        <table
                          width="100%"
                          border={0}
                          cellPadding={0}
                          cellSpacing={0}
                          align="center"
                          className="fullPadding"
                        >
                          <tbody>
                            <tr>
                              <td>
                                <table
                                  width="40%"
                                  border={0}
                                  cellPadding={0}
                                  cellSpacing={0}
                                  align="left"
                                  className="col"
                                >
                                  <tbody>
                                    <tr>
                                      <td align="left">
                                        <img
                                          style={{
                                            objectFit: "contain",
                                            width: "150px",
                                            borderRadius: "0"
                                          }}
                                          src="/images/logo.png"
                                          alt="logo"
                                          border={0}
                                          crossOrigin="anonymous"
                                        />
                                      </td>
                                    </tr>
                                    <tr>
                                      <td height={40} />
                                    </tr>
                                    <tr>
                                      <td
                                        style={{
                                          fontSize: "14px",
                                          color: "#5b5b5b",
                                          lineHeight: "1.5",
                                          verticalAlign: "top",
                                          textAlign: "left",
                                        }}
                                      >
                                        Hello,{" "}
                                        <b
                                          style={{
                                            textTransform: "capitalize",
                                          }}
                                        >
                                          {invoiceData?.userdata?.name ?? "-"}
                                        </b>
                                        <br /> Thank you for purchasing plan
                                        from our organigation.
                                        <br /> Email :{" "}
                                        <b style={{ color: "#1e7df8" }}>
                                          {invoiceData?.userdata?.email ?? "-"}
                                        </b>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                                <table
                                  width="60%"
                                  border={0}
                                  cellPadding={0}
                                  cellSpacing={0}
                                  align="right"
                                  className="col"
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          fontSize: "40px",
                                          color: "#21cc99",
                                          lineHeight: 1.5,
                                          verticalAlign: "top",
                                          textAlign: "right",
                                        }}
                                      >
                                        Invoice
                                      </td>
                                    </tr>
                                    <tr>
                                      <td height={40} />
                                    </tr>
                                    <tr>
                                      <td
                                        style={{
                                          fontSize: "14px",
                                          color: "#5b5b5b",
                                          lineHeight: "1.7",
                                          verticalAlign: "top",
                                          textAlign: "right",
                                        }}
                                      >
                                        <b>Date : </b>
                                        {invoiceData?.planDetails?.purchaseDate
                                          ? invoiceData?.planDetails
                                            ?.purchaseDate
                                          : "-"}
                                        <br />
                                        <b>Transaction Id : </b>
                                        {invoiceData?.transactionId ?? "-"}
                                        <br />

                                        <b>Plan : </b>
                                        {invoiceData?.planDetails?.name ?? "-"}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
        <table
          width="100%"
          border={0}
          cellPadding={0}
          cellSpacing={0}
          align="center"
          className="fullTable"
        >
          <tbody>
            <tr>
              <td>
                <table
                  width="100%"
                  border={0}
                  cellPadding={0}
                  cellSpacing={0}
                  align="center"
                  className="fullTable"
                  bgcolor="#ffffff"
                >
                  <tbody>
                    <tr>
                      <td>
                        <table
                          width="100%"
                          border={0}
                          cellPadding={0}
                          cellSpacing={0}
                          align="center"
                          className="fullPadding"
                        >
                          <tbody>
                            <tr height={100}>
                              <td colSpan={"6"}>
                                Subscription Plan :
                                <b> {invoiceData?.planDetails?.name ?? "-"}</b>
                              </td>
                            </tr>
                            <tr>
                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 10px 7px 0",
                                }}
                                align="left"
                              >
                                Plan Name
                              </th>

                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 10px 7px 0",
                                }}
                                align="left"
                              >
                                Payment Method
                              </th>
                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 10px 7px 0",
                                }}
                                align="left"
                              >
                                Start Date
                              </th>
                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 10px 7px 0",
                                }}
                                align="left"
                              >
                                End Date
                              </th>
                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 0 7px",
                                }}
                                align="center"
                              >
                                Amount
                              </th>
                              <th
                                style={{
                                  fontSize: "14px",
                                  color: "#5b5b5b",
                                  fontWeight: "normal",
                                  lineHeight: 1.5,
                                  verticalAlign: "top",
                                  padding: "0 0 7px",
                                }}
                                align="right"
                              >
                                Subtotal
                              </th>
                            </tr>
                            <tr>
                              <td
                                height={1}
                                style={{ background: "#bebebe" }}
                                colSpan={7}
                              />
                            </tr>

                            <tr>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                }}
                                className="article"
                              >
                                {invoiceData?.planDetails?.name ?? "-"}
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                  textTransform: "capitalize",
                                }}
                                className="article"
                              >
                                {invoiceData?.paymentType ?? "-"}
                              </td>

                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                }}
                              >
                                {invoiceData?.planDetails?.purchaseDate ?? "-"}
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                }}
                              >
                                {invoiceData?.planDetails?.expDate ?? "-"}
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                }}
                                align="center"
                              >
                                ${invoiceData?.planDetails?.price ?? "-"}
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#12131a",
                                  lineHeight: "18px",
                                  verticalAlign: "top",
                                  padding: "15px 0",
                                }}
                                align="right"
                              >
                                <strong>
                                  ${invoiceData?.planDetails?.price ?? "-"}
                                </strong>
                              </td>
                            </tr>
                            <tr>
                              <td
                                height={1}
                                colSpan={7}
                                style={{ borderBottom: "1px solid #e4e4e4" }}
                              />
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td height={20} />
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
        <table
          width="100%"
          border={0}
          cellPadding={0}
          cellSpacing={0}
          align="center"
          className="fullTable"
        >
          <tbody>
            <tr>
              <td>
                <table
                  width="100%"
                  border={0}
                  cellPadding={0}
                  cellSpacing={0}
                  align="center"
                  className="fullTable"
                  bgcolor="#ffffff"
                >
                  <tbody>
                    <tr>
                      <td>
                        <table
                          width="100%"
                          border={0}
                          cellPadding={0}
                          cellSpacing={0}
                          align="center"
                          className="fullPadding"
                        >
                          <tbody>
                            <tr>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#646a6e",
                                  lineHeight: "1.8",
                                  verticalAlign: "top",
                                  textAlign: "right",
                                }}
                              >
                                Subtotal
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#646a6e",
                                  lineHeight: "22px",
                                  verticalAlign: "top",
                                  textAlign: "right",
                                  whiteSpace: "nowrap",
                                }}
                                width={80}
                              >
                                <strong>
                                  ${invoiceData?.planDetails?.price ?? "-"}
                                </strong>
                              </td>
                            </tr>
                            <tr>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#000",
                                  lineHeight: "22px",
                                  verticalAlign: "top",
                                  textAlign: "right",
                                }}
                              >
                                <strong>Grand Total</strong>
                              </td>
                              <td
                                style={{
                                  fontSize: "14px",
                                  color: "#000",
                                  lineHeight: "22px",
                                  verticalAlign: "top",
                                  textAlign: "right",
                                }}
                              >
                                <strong>
                                  ${invoiceData?.planDetails?.price ?? "-"}
                                </strong>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
        <table
          width="100%"
          border={0}
          cellPadding={0}
          cellSpacing={0}
          align="center"
          className="fullTable"
        >
          <tbody>
            <tr>
              <td>
                <table
                  width="100%"
                  border={0}
                  cellPadding={0}
                  cellSpacing={0}
                  align="center"
                  className="fullTable"
                  bgcolor="#ffffff"
                  style={{ borderRadius: "0 0 10px 10px" }}
                >
                  <tbody>
                    <tr>
                      <td>
                        <table
                          width="100%"
                          border={0}
                          cellPadding={0}
                          cellSpacing={0}
                          align="center"
                          className="fullPadding"
                        >
                          <tbody>
                            <tr>
                              <td colSpan={7} height="40px" />
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                    <tr className="spacer">
                      <td height={20} />
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td height={20} />
            </tr>
          </tbody>
        </table>
      </div>
      <button className="pxs_btn" onClick={handlePrint}>
        Print Invoice
      </button>
    </div>
  );
};

export default BillingInvoice;
