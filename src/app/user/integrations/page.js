"use client";

import Integrations from "@/app/components/user/Integrations";
import React from "react";

const IntegrationsPage = () => {
  return (
    <div className="pxs_page_wrapper pxs_integration_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <Integrations />
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationsPage;
