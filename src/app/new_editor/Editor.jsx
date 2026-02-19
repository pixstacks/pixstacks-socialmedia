import { useEffect, useState } from "react";
import Canvas from "./elements/canvas/Canvas";
import { FabricProvider } from "./elements/canvas/FabricContext";
import Header from "./elements/header/Header";
import { useParams } from 'next/navigation';
import { callApi } from "@/utils/commanService";
import Toolbar from "./elements/toolbar/Toolbar";
import useStore from "@/store/useStore";
import { useEditorStore } from '@/store/editorStore';
import LeftSidebar from "./elements/sidebar/LeftSidebar";
import './style.css';
import RightSidebar from "./elements/sidebar/RightSidebar";
import { showLoader } from "./helper";
import CommonActions from "./elements/canvas/CommonActions";
import { initEditorSession } from "./storeEditorDB";

const Editor = () => {
    let { id } = useParams();
    const [canvasSize, setCanvasSize] = useState(null);
    const [designTitle, setDesignTitle] = useState('Untitled');
    let userData = useStore((state) => state.userdata);
    const { setDesign, setEditorFonts } = useEditorStore();
    let { role } = userData;
    const [activeObject, setActiveObject] = useState({});
    const [activeObjectPosition, setActiveObjectPosition] = useState(null);
    const [editorId, setEditorId] = useState(null);
    if (typeof window !== "undefined") {
        window.ImageEditor = {
            activeObject,
            setActiveObject,
            setActiveObjectPosition,
            activeObjectPosition,
            editorId
        };
    }
    useEffect(() => {
        if (id) {
            getDesignData(id);
        }
        getEditorFonts();
    }, [id]);

    useEffect(() => {
        let editorId = Date.now();
        initEditorSession(editorId).then(() => {
            setEditorId(editorId);
        })
        showLoader(true, 'Loading...');
        document.addEventListener('mouseup', function (e) {
            // Hide dropdown
            let alldd = document.querySelectorAll('[dd-status="open"]');
            alldd.forEach(dd => {
                let check = dd.getAttribute("stopPopup")
                if (!dd.contains(e.target) && !check) {
                    dd.removeAttribute('dd-status');
                }
            });
        });
    }, []);


    const getDesignData = async (did) => {
        let url = `editor/get-designs?target=${did}&imageData=true`;
        if (role == "Admin") {
            url += "&designType=template";
        }
        const resp = await callApi({
            method: "GET",
            url,
        });
        if (resp) {
            setDesignTitle(resp.data[0].title);
            let size = resp.data[0].dimension;
            setDesign(resp.data[0]);
            setCanvasSize({
                width: parseInt(size.width.toString().replace("px", "").trim(), 10),
                height: parseInt(size.height.toString().replace("px", "").trim(), 10),
            });
            showLoader(false);
        }
    }
    const getEditorFonts = async () => {
        let url = `editor/get-editor-fonts`;
        const resp = await callApi({
            method: "GET",
            url,
        });
        if (resp.status) {
            setEditorFonts(resp.data);
            showLoader(false);
        }
    }
    return (
        <FabricProvider>
            <CommonActions editorId={editorId} />
            <div className="editor_loader loader blur_bg pxj_fullscreen_loader">
                <div className="spinner">
                    <div className="ball"></div>
                    <div className="ball"></div>
                    <div className="ball"></div>
                </div>
                <div className="editor_loader_text pxj_fullscreen_loader_text">Loading...</div>
            </div>
            <Header title={designTitle} setTitle={setDesignTitle} />
            <Canvas canvasSize={canvasSize} />
            {/* <EventElement /> */}
            <Toolbar />
            <LeftSidebar />
            <RightSidebar />
        </FabricProvider>
    );
}

export default Editor;