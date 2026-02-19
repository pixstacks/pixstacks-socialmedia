import Header from "../components/common/Header";
import Sidebar from "../components/common/Sidebar";

export default function UserLayout({ children }) {
    return (
        <div className="pxs_main_wrapper">
            <Header via="User" />
            <Sidebar via="User" />
            {children}
        </div>
    );
}
