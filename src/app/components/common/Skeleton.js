import React from "react";

const Skeleton = ({ className = "", skeletonKey = "1" }) => {
  return <div key={skeletonKey} className={`pxs_skeleton ${className}`}></div>;
};

export default Skeleton;
