import { Download, Save, ChevronLeft, SquarePen } from 'lucide-react';
import { useFabric } from '../canvas/FabricContext';
import svg from '../svg';
import styles from './Header.module.css';
import useStore from "@/store/useStore";
import { dropdownToggle, downloadFile, saveCanvas } from '../../helper';
import { useEditorStore } from '@/store/editorStore';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Modal from '@/app/components/common/Modal';
import { toast } from '@/utils/commanService';
import Link from 'next/link';
const Header = (props) => {
    const { title } = props;
    const canvas = useFabric();

    const { selectedLang, userdata } = useStore(state => state);
    const words = (selectedLang && typeof selectedLang.words === "object") ? selectedLang.words : {};

    const store = useEditorStore((state) => state);
    const [isModalOpen, setIsModalOpen] = useState("");
    const [titleText, setTitleText] = useState(title);
    const [loading, setLoading] = useState("");
    const changeTitle = async () => {
        setLoading("add");
        await saveCanvas({ canvas, store }, { title: titleText });
        props.setTitle(titleText);
        setLoading("");
        setIsModalOpen("")
    }
    const currentUrl = usePathname();
    return (
        <>

            <div className={styles.header_wrapper}>
                <div className={styles.header_left}>
                    <div className={styles.back} onClick={() => {
                        if (typeof window !== "undefined") {
                            window.location.href = currentUrl.includes("/design/") ? "/user/designs" : "/admin/templates";
                        }
                    }}>
                        <ChevronLeft />
                    </div>
                    <Link href={userdata?.role == "User" ? "/user/dashboard" : "/admin/templates"} className={styles.logo} ><img width={120} src={"/images/logo.png"} alt="logo" /></Link>
                    <div className={styles.divier}></div>
                    <div className={styles.design_title}><SquarePen onClick={() => { console.log("Hiiii"); setIsModalOpen("title"); setTitleText(title) }} size={16} /> {title}</div>
                </div>
                <div className={styles.header_right}>
                    <div className={`px_dropdown_wrapper`}>
                        <button className='px_btn px_btn_outline px_dropdown_toggle' onClick={(e) => dropdownToggle(e)}> <Download /> Download</button>
                        <div className='px_dropdown'>
                            <div className='px_dropdown_inner'>
                                <div className='px_dropdown_title'>Download</div>
                                <div className='px_btn_list'>
                                    <button className='px_btn px_btn_outline' onClick={(e) => downloadFile({ canvas }, { type: 'png', filename: `${title}.png`, download: true })}> <Download /> PNG</button>
                                    <button className='px_btn px_btn_outline' onClick={(e) => downloadFile({ canvas }, { type: 'jpeg', filename: `${title}.jpeg`, download: true })}> <Download /> JPEG</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button
                        className='px_btn'
                        onClick={async (e) => {
                            e.preventDefault();
                            if (canvas) {
                                await canvas.discardActiveObject();
                                await canvas.renderAll();
                                toast("Please wait while we are saving your design.", true);
                                await saveCanvas({ canvas, store });
                                toast("Design saved successfully!", true);
                            } else {
                                toast("Canvas not found.", true);
                            }
                        }}
                    >
                        <Save /> Save Design
                    </button>
                </div>
            </div>
            <Modal
                isOpen={isModalOpen === "title"}
                onClose={() => setIsModalOpen("")}
                title={words["Update Design Title"] || "Update Design Title"}
            > <div className="row">
                    <div className="col-12">
                        <div className="pxs_main_input">
                            <label className="fs_14 fw_600">
                                {words["Title"] || "Title"}{" "}
                                <span className="pxs_required">*</span>
                            </label>
                            <input
                                className="fs_14 fw_400"
                                type="text"
                                placeholder={words["Enter Title"] || "Enter Title"}
                                value={titleText}
                                onChange={(e) => setTitleText(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-12">
                        <button
                            onClick={changeTitle}
                            className="pxs_btn fs_14 fw_500"
                            disabled={loading === "title"}
                        >
                            {loading === "title" ? words["Updating.."] || "Updating.." : words["Update"] || "Update"}
                        </button>
                    </div>
                </div>
            </Modal> </>
    );
}

export default Header;