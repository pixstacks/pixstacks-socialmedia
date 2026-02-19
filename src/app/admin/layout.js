import Header from "../components/common/Header";
import Sidebar from "../components/common/Sidebar";
export default function AdminLayout({ children }) {
    return (
        <div className="pxs_main_wrapper">
            <Header via="Admin" />
            <Sidebar via="Admin" />
            {children}
        </div>
    );
}
