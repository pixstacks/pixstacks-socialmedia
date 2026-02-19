import { useEditorStore } from '@/store/editorStore';

import styles from './Sidebar.module.css';
import Media from './media/Media';
import { addText, editorConfig, fontLoads, showCanvasLoader, showLoader } from '../../helper';
import { useFabric } from '../canvas/FabricContext';
import { useEffect, useState } from 'react';
import Elements from './elements/Elements';
import Uploads from './uploads/Uploads';
import AICreate from './ai_create/AICreate';
import { callApi, toast } from '@/utils/commanService';
import { Tooltip } from '@mui/material';
import { PlusCircleIcon, X } from 'lucide-react';
import { usePathname } from 'next/navigation';


const LeftSidebar = () => {
    const canvas = useFabric();
    const store = useEditorStore((state) => state);
    const [sidebarTitle, setSidebarTitle] = useState('Text');

    const titleMap = {
        "text": 'Text',
        "elements": 'Elements',
        "color_picker": 'Edit Color',
        "media": 'Media',
        "uploads": 'Uploads',
        "drawing": 'Drawing',
        "ai_create": 'AI Create',
    }

    useEffect(() => {
        setSidebarTitle(titleMap[store.activeTool]);
    }, [store.activeTool]);

    const textELements = [
        {
            tag: "h1",
            label: "Heading Text",
            options: {
                text: "Heading Text",
                width: 200,
                fontSize: 46,
                fontFamily: "Roboto",
                fontWeight: 700,
                fill: "rgba(34, 34, 34, 1)",
                textAlign: "center",
            },
        },
        {
            tag: "h3",
            label: "Sub Heading Text",
            options: {
                text: "Sub Heading Text",
                width: 200,
                fontSize: 18,
                fontFamily: "Roboto",
                fontWeight: 600,
                fill: "rgba(34, 34, 34, 1)",
                textAlign: "center",
            },
        },
        {
            tag: "p",
            label: "The quick brown fox jumps over the lazy dog",
            options: {
                text: "The quick brown fox jumps over the lazy dog",
                width: 200,
                fontSize: 14,
                fontFamily: "Roboto",
                fontWeight: 400,
                fill: "rgba(34, 34, 34, 1)",
                textAlign: "center",
            },
        },
    ]
    const [textStyles, setTextStyles] = useState([]);

    const getTextStyle = async () => {
        const resp = await callApi({
            method: "GET",
            url: "editor/get-text-styles"
        });
        if (resp.status) {
            setTextStyles(resp.data);
        }
    }

    useEffect(() => {
        getTextStyle();
    }, []);

    // Add text from clipboard to canvas
    // useEffect(() => {
    //     const addCopiedTextToClipboard = async (event) => {
    //         const pastedText = event.clipboardData.getData('text/plain');
    //         const activeObject = canvas.getActiveObject();
    //         if (activeObject.type !== "textbox")
    //             event.preventDefault();
    //         if (pastedText) {
    //             addText(canvas, {
    //                 text: pastedText,
    //                 width: 200,
    //                 fontSize: 20,
    //                 fontFamily: "Roboto",
    //                 fontWeight: 400,
    //                 fill: "rgba(34, 34, 34, 1)",
    //                 textAlign: "center",
    //             });
    //         }
    //     }
    //     document.addEventListener('paste', addCopiedTextToClipboard);
    //     return () => {
    //         document.removeEventListener('paste', addCopiedTextToClipboard);
    //     };
    // }, [canvas]);


    const saveTextStyle = async () => {
        const activeObject = canvas.getActiveObject();
        if (!activeObject) {
            toast("No active object selected!", false);
            return;
        }
        showLoader(true, 'Saving...');
        const removeClipPathRecursively = (obj) => {
            obj.clipPath = null;
            if (obj.type === "group" || obj.type === "activeSelection") {
                obj._objects.forEach((child) => removeClipPathRecursively(child));
            }
        };

        activeObject.clone(async (clonedObj) => {
            removeClipPathRecursively(clonedObj);

            clonedObj.set({
                left: 0,
                top: 0,
                originX: "left",
                originY: "top",
            });
            clonedObj.setCoords();

            const bounds = clonedObj.getBoundingRect(true, true);
            const padding = 1;

            const tempCanvas = new fabric.Canvas(document.createElement("canvas"));
            tempCanvas.setDimensions({
                width: bounds.width + padding * 2,
                height: bounds.height + padding * 2,
            });

            clonedObj.set({
                left: padding,
                top: padding,
            });

            tempCanvas.add(clonedObj);
            tempCanvas.renderAll();

            const previewDataUrl = tempCanvas.toDataURL({
                format: "png",
                quality: 1.0,
                multiplier: 2,
            });

            // Convert to Blob
            const res = await fetch(previewDataUrl);
            const imageBlob = await res.blob();

            // Build FormData for API
            const formData = new FormData();
            formData.append("id", activeObject.id || Date.now().toString());
            formData.append("obj", JSON.stringify(activeObject.toJSON(editorConfig.customData))); // save object JSON
            formData.append("imageFile", imageBlob, "preview.png");

            // Save to DB/S3
            try {
                const resp = await callApi({
                    method: "POST",
                    url: "editor/add-textdata",
                    data: formData,
                    isFormdata: true,
                });
                showLoader(false);
                // console.log("Saved successfully:", resp);
            } catch (err) {
                console.error("Error saving:", err);
            }
        });
    };

    const addTextStyle = async (data) => {
        if (data._id) {
            showCanvasLoader(true, "Loading...");
            const singleData = await callApi({
                method: "GET",
                url: `editor/get-text-styles?target=${data._id}`,
            });
            if (singleData.status) {
                const res = singleData.data[0];
                canvas.requestRenderAll();
                fabric.util.clearFabricFontCache();
                let frame = canvas.getObjects().find((o) => o.canvasFrame);
                await fontLoads(null, { objects: [res.data] });
                fabric.util.enlivenObjects([res.data], async function (objects) {
                    objects.forEach(function (o) {
                        o.set({
                            top: frame.top,
                            left: frame.left,
                        });
                        const applyFrameClip = (obj) => {
                            obj.clipPath = frame;
                            if (obj.type === "group" && obj._objects) {
                                obj._objects.forEach((child) => applyFrameClip(child));
                            }
                        };
                        applyFrameClip(o);
                        canvas.add(o);
                    });
                    canvas.renderAll();
                    showCanvasLoader(false);
                });
            }
        }
    };
    const deleteTextStyle = async (data) => {
        if (data._id) {
            showLoader(true, 'Deleting...');
            const deleteData = await callApi({
                method: "GET",
                url: `editor/delete-text-style?target=${data._id}`
            });
            if (deleteData.status) {
                toast("Typography deleted Successfully", true);
                let copyTextStyles = [...textStyles];
                if (copyTextStyles.indexOf(data) != -1) {
                    copyTextStyles.splice(copyTextStyles.indexOf(data), 1);
                }
                setTextStyles(copyTextStyles);
            }
            else {
                toast.error('Error while fetching Typography');
            }
            showLoader(false);
        }
    }
    const currentUrl = usePathname();
    return (
        <div className={`${styles.sidebar_wrapper} ${styles.left}`}>
            <div className={styles.sidebar_title} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                {sidebarTitle}
                {
                    currentUrl.includes("/template/") &&
                    <Tooltip title="Add Typography" placement="top" arrow disableInteractive>
                        <div className='px_add_text_style_btn' onClick={() => saveTextStyle()}><PlusCircleIcon size={16} /></div>
                    </Tooltip>
                }
            </div>

            {/* Text tab start */}
            <div
                className={styles.sidebar_body}
                style={{ display: store.activeTool === "text" ? "block" : "none" }}
            >
                {textELements.map(({ tag: Tag, label, options }, idx) => (
                    <div key={idx} className="px_text_item" onClick={() => addText(canvas, options)}>
                        <Tag

                            style={{ cursor: "pointer" }}
                        >
                            {label}
                        </Tag>
                    </div>
                ))}
                <div style={{ height: 20 }}></div>
                <div className='px_input_wrapper'>
                    <label>Typography</label>
                    <div className="px_image_list col2">
                        <div className="px_image_list_inner">
                            {textStyles.map((item) => (
                                <div key={item._id} className="px_image_item">
                                    <div className="px_image_item_inner">
                                        {
                                            currentUrl.includes("/template/") &&
                                            <Tooltip title="Remove" placement="top" arrow disableInteractive>
                                                <div onClick={() => deleteTextStyle(item)} className="px_image_item_remove"><X strokeWidth={4} /></div>
                                            </Tooltip>
                                        }
                                        <div className="px_image_item_img" onClick={() => addTextStyle(item)}>
                                            <img src={`${process.env.NEXT_PUBLIC_S3_PATH}${item.imageUrl}`} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {/* Text tab end */}

            {/* Elements tab start */}
            <div className={styles.sidebar_body} style={{ display: store.activeTool == "elements" ? 'block' : 'none' }}>
                <Elements />
            </div>
            {/* Elements tab end */}

            {/* Media tab start */}
            <div className={styles.sidebar_body} style={{ display: store.activeTool == "media" ? 'block' : 'none' }}>
                <Media />
            </div>
            {/* Media tab end */}

            {/* Upload tab start */}
            <div id="pxj_upload_tab" className={styles.sidebar_body} style={{ display: store.activeTool == "uploads" ? 'block' : 'none' }}>
                <Uploads />
            </div>
            {/* Upload tab end */}

            {/* AI Create tab start */}
            <div className={styles.sidebar_body} style={{ display: store.activeTool == "ai_create" ? 'block' : 'none' }}>
                <AICreate />
            </div>
            {/* AI Create tab end */}

        </div>
    );
}

export default LeftSidebar;