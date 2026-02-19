import { v4 as uuidv4 } from 'uuid';
import { callApi } from "@/utils/commanService";
import WebFont from "webfontloader";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css'
import { editorIndexDB } from './storeEditorDB';
import { setIsUndoRedo } from './elements/toolbar/UndoRedo';

export const editorConfig = {
    customData: ["id", "name", "props", "canvasFrame", "imageUrl", "oldImageUrl", "isMask", "isFrame", "isPxSvg", "isPxMask", "lockElement", "selectable", "hasControls"]
};

export function uId() {
    var id = '';
    id = uuidv4();
    return id;
}

export function copyObject(objects) {
    return JSON.parse(JSON.stringify(objects));
}

export function showLoader(status, text = '') {
    let wrapper = document.querySelector('.pxj_fullscreen_loader');
    let textEl = document.querySelector('.pxj_fullscreen_loader_text');
    if (!wrapper) return;
    if (status == true) {
        wrapper.classList.add('show');
        textEl.innerText = text;
    } else {
        wrapper.classList.remove('show');
        textEl.innerText = '';
    }
}
export function showCanvasLoader(status, text = '') {
    let wrapper = document.querySelector('.pxj_editor_loader');
    let textEl = document.querySelector('.pxj_editor_loader_text');
    if (!wrapper) return;
    if (status == true) {
        wrapper.classList.add('show');
        textEl.innerText = text;
    } else {
        wrapper.classList.remove('show');
        textEl.innerText = '';
    }
}

export function skeletonLoader(data) {
    const { type, count, width, height, style } = data;
    if (type == 'list') {
        return <Skeleton count={count ? count : 2} width={width ? width : '100%'} height={height} style={style} />
    }
    if (type == 'grid') {
        return <Skeleton count={count ? count : 2} width={width ? width : '100%'} height={height} style={style} inline />
    }
}

// Create frame
// export async function createCanvasFrame(canvas, canvasSize, data, store) {
//     await fontLoads();
//     console.log("calling")
//     if (canvas) {
//         let t = canvas.getWidth() / 2;
//         let l = canvas.getHeight() / 2;
//         let canvasFrame = new fabric.Rect({
//             name: 'Frame',
//             width: canvasSize.width,
//             height: canvasSize.height,
//             fill: '#FFFFFF',
//             id: uId(),
//             originX: 'center',
//             originY: 'center',
//             canvasFrame: true,
//             selectable: false,
//             hasControls: false,
//             evented: false,
//             globalCompositeOperation: "source-over",
//             ...data,
//             left: canvas.getWidth() / 2,
//             top: canvas.getHeight() / 2,
//             absolutePositioned: true,
//         });
//         canvas.add(canvasFrame);
//         fitCanvas(canvas, store);
//         const frame = canvas.getObjects().find((o) => o.canvasFrame);
//         if (frame && window?.ImageEditor?.setActiveObject) {
//             window.ImageEditor.setActiveObject(frame);
//         }
//     }
// }

// Add Objects
export function addText(canvas, textOptions) {
    if (canvas) {
        let frame = canvas.getObjects().find((o) => o.canvasFrame);
        let text = new fabric.Textbox(textOptions.text, {
            name: 'Text',
            top: textOptions.top ? textOptions.top : frame.top,
            left: textOptions.left ? textOptions.left : frame.left,
            //width: textOptions.width ? textOptions.width : canvas.getWidth() / 2,
            //height: textOptions.height  ? textOptions.height : canvas.getHeight() / 2,
            fontSize: textOptions.fontSize ? textOptions.fontSize : 16,
            fontFamily: textOptions.fontFamily ? textOptions.fontFamily : 'Figtree',
            fontWeight: textOptions.fontWeight ? textOptions.fontWeight : 'normal',
            fill: textOptions.fill ? textOptions.fill : 'rgba(34, 34, 34, 1)',
            textAlign: textOptions.textAlign ? textOptions.textAlign : 'center',
            isWrapping: true,
            strokeUniform: true,
            objectCaching: false,
            id: uId(),
        });
        text.clipPath = frame;
        // console.log(text);
        canvas.add(text);
        canvas.setActiveObject(text);
        canvas.requestRenderAll();
    }
}
export function addImageToCanvas(canvas, imageUrl, isFrame = false) {
    if (!canvas) return;
    if (!imageUrl) return;
    let frame = canvas.getObjects().find((o) => o.canvasFrame);
    if (imageUrl.endsWith('.svg')) {
        fabric.loadSVGFromURL(
            imageUrl,
            (objects, options) => {
                // console.log(objects);
                const svg = fabric.util.groupSVGElements(objects, options);
                svg.set({
                    id: uId(),
                    name: objects.length == 1 ? "Shape" : 'SVG',
                    isPxSvg: true,
                    isPxMask: objects.length == 1 ? true : false,
                    strokeUniform: true,
                    // objectCaching: false,
                    left: frame.left,
                    top: frame.top, // ✅ fix
                });
                const bounds = svg.getBoundingRect();
                if (frame.width < bounds.width || frame.height < bounds.height) {
                    const scaleFactor = Math.min(frame.width / bounds.width, frame.height / bounds.height);
                    svg.scale(scaleFactor - 0.04);
                }
                svg.set({
                    top: frame.top,
                    left: frame.left
                });
                svg.clipPath = frame;
                canvas.add(svg);
                canvas.setActiveObject(svg);
                canvas.requestRenderAll();
            },
            null,
            { crossOrigin: "anonymous" }
        );
    }
    else if (imageUrl.endsWith('.png') || imageUrl.endsWith('.jpg')) {
        fabric.Image.fromURL(imageUrl, (img) => {
            img.set({
                id: uId(),
                title: 'Image',
                strokeUniform: true,
                top: frame.top,
                left: frame.left,
                imageUrl: imageUrl,
                ...(isFrame ? { isFrame: true } : {})
            });
            if (frame.width < img.width || frame.height < img.height) {
                var scaleFactor = Math.min(frame.width / img.width, frame.height / img.height);
                img.scale(scaleFactor - 0.04);
            }
            img.clipPath = frame;
            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.requestRenderAll();
        }, { crossOrigin: "Anonymous" });
    }
}
export function addBackgroundToFrame(canvas, imageUrl) {
    if (!canvas || !imageUrl) return;
    window?.ImageEditor?.saveCanvasOldHistory();
    const frame = canvas.getObjects().find(o => o.canvasFrame);
    if (!frame) return;
    fabric.Image.fromURL(
        imageUrl,
        (img) => {
            // create offscreen canvas exactly matching frame size
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = frame.width * frame.scaleX;
            tempCanvas.height = frame.height * frame.scaleY;
            const ctx = tempCanvas.getContext("2d");

            ctx.drawImage(
                img.getElement(),
                0,
                0,
                tempCanvas.width,
                tempCanvas.height
            );

            const pattern = new fabric.Pattern({
                source: tempCanvas,
                repeat: "no-repeat",
            });

            frame.set({
                fill: pattern,
                fillType: "pattern",
                fillImageUrl: imageUrl, // keep reference for undo/redo
            });
            canvas.requestRenderAll();
            window?.ImageEditor?.saveCanvasNewHistory();
        },
        { crossOrigin: "anonymous" }
    );
}


export async function deleteObject(canvas, customProps) {
    if (!canvas) return;
    const object = canvas.getActiveObject();
    if (!object) return;
    const editorId = window?.ImageEditor?.editorId
    if (object.type === "activeSelection") {
        const objectsInGroup = object._objects.slice();
        canvas.discardActiveObject();
        objectsInGroup.forEach((obj) => {
            canvas.remove(obj);
        });
        const objs = objectsInGroup.map((o) => o.toObject(editorConfig.customData));
        const action = {
            type: "remove",
            data: objs,
            timestamp: new Date().toISOString(),
        };
        await editorIndexDB.addAction(action);
    } else {
        const action = {
            type: "remove",
            data: [object.toObject(editorConfig.customData)],
            timestamp: new Date().toISOString(),
        };
        await editorIndexDB.addAction(action);
        canvas.remove(object);
    }
    window.ImageEditor.setHasUndo(true);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
}
// Duplicate Objects
export function duplicateObject(canvas) {
    if (canvas) {
        let activeObj = canvas.getActiveObject();
        if (!activeObj) return;
        canvas.discardActiveObject().requestRenderAll();
        activeObj.clone(async (clonedObj) => {
            canvas.discardActiveObject();
            if (clonedObj.type === 'activeSelection') {
                // Important: set canvas reference before iterating
                clonedObj.canvas = canvas;

                clonedObj.forEachObject((obj) => {
                    let newId = uId();
                    obj.set({
                        id: newId,
                        left: obj.left + 20,
                        top: obj.top + 20,
                    });
                    obj.setCoords();
                    canvas.add(obj);
                });

                // update coordinates after adding objects
                clonedObj.setCoords();
            } else {
                let newId = uId();
                clonedObj.set({
                    id: newId,
                    name: activeObj.name,
                    left: clonedObj.left + 20,
                    top: clonedObj.top + 20,
                });
                clonedObj.setCoords();
                canvas.add(clonedObj);
            }
            canvas.setActiveObject(clonedObj);
            canvas.requestRenderAll();
        }, editorConfig.customData);
    }
}
// Create Group
export const createGroup = async (canvas) => {
    setIsUndoRedo(true);
    const activeSelection = canvas.getActiveObject();
    if (!activeSelection || activeSelection.type !== "activeSelection") return;

    const groupId = uId();
    const action = {
        type: "group-add",
        data: [{
            id: groupId,
            objectIds: activeSelection._objects.map(o => o.id),
        }],
    };
    await editorIndexDB.addAction(action);
    const group = activeSelection.toGroup();
    group.set({ id: groupId });
    canvas.setActiveObject(group);
    canvas.requestRenderAll();
    window?.ImageEditor?.setActiveObject(group);
    setIsUndoRedo(false);
    window?.ImageEditor?.saveCanvasOldHistory()
};

export const removeGroup = async (canvas) => {
    setIsUndoRedo(true);

    const group = canvas.getActiveObject();
    if (!group || group.type !== 'group') return;
    // console.log(group._objects, "group");
    const activeSelection = group.toActiveSelection();
    canvas.setActiveObject(activeSelection);
    canvas.requestRenderAll();
    window?.ImageEditor?.setActiveObject(activeSelection);
    const objectIds = activeSelection._objects.map(obj => obj.id);
    const action = {
        type: "group-remove",
        data: [{
            id: group.id,
            objectIds,
        }],
        timestamp: new Date().toISOString(),
    };
    await editorIndexDB.addAction(action);
    setIsUndoRedo(true);
};

export const unMaskElement = (canvas, groupId) => {
    let object;
    if (groupId) {
        object = canvas.getObjects().find(o => o.id === groupId && o.type === "group");
    } else {
        object = canvas.getActiveObject();
    }
    setIsUndoRedo(true);
    if (!object || object.type !== "group") return null;
    const items = object._objects;
    object._restoreObjectsState();
    canvas.remove(object);
    let imageElement = null;
    let frameElement = null;
    items.forEach((item) => {
        item.set({
            opacity: 1,
        });

        if (item.globalCompositeOperation === "source-atop") {
            // ✅ This is the image
            item.set({
                opacity: 1,
                globalCompositeOperation: "",
            });
            const frame = canvas.getObjects().find((o) => o.canvasFrame);
            item.clipPath = frame
            imageElement = item;
        } else {
            // ✅ This is the frame
            frameElement = item;
            if (item.isFrame !== undefined) {
                item.isFrame = true;
                item.selectable = true;
            }
        }
    });
    // Add frame first, then image on top
    if (frameElement) canvas.add(frameElement);
    if (imageElement) canvas.add(imageElement);
    canvas.renderAll();
    setIsUndoRedo(true);
    // ✅ Set image as the active object
    if (imageElement) {
        window?.ImageEditor?.setActiveObject(imageElement);
    }
    return items;
};



export function selectAllObjects(canvas) {
    if (canvas) {
        var objs = [];
        canvas.discardActiveObject().requestRenderAll();
        canvas.getObjects().map(function (o) {
            if (!o.canvasFrame) {
                if (o.lockElement) return;
                o.set('active', true);
                objs.push(o);
            }
        });
        if (objs.length) {
            var selection = new fabric.ActiveSelection(objs, {
                canvas: canvas
            });
            canvas.setActiveObject(selection);
            canvas.requestRenderAll();
        }
    }
}

// Show/Hide Object
export function showHideObject(canvas, obj) {
    if (!obj) return;
    if (obj._objects) {
        obj._objects.forEach(o => showHideObject(o));
    } else {
        obj.set({
            visible: !obj.visible
        });
    }
    canvas.requestRenderAll();
}

// Lock/Unlock Object
export function lockUnlockObject(canvas, obj) {
    if (!obj) return;
    if (obj._objects) {
        obj._objects.forEach(o => lockUnlockObject(o));
    } else {
        let lock = { selectable: true, hasControls: true, lockElement: false };
        if (obj?.lockElement === undefined || obj?.lockElement === false) {
            lock = { selectable: false, hasControls: false, lockElement: true };
        }
        obj.set(lock);
    }
    canvas.discardActiveObject();
    canvas.requestRenderAll();
}

export const fitCanvas = async (canvas, store) => {
    return new Promise((resolve, reject) => {
        let frame = canvas.getObjects().find((o) => o.canvasFrame);
        if (frame) {
            var ww = canvas.width - 650;
            var wh = canvas.height - 180;
            var sw = ww / frame.width;
            var sh = wh / frame.height;
            var scale = Math.min(sw, sh);
            const center = canvas.getCenter();
            const centerPoint = new fabric.Point(center.left, (center.top - 30));
            let zm = parseFloat(scale * 100).toFixed();
            if (zm >= 10 && zm <= 500) {
                canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
                let vpt = copyObject(canvas.calcOffset().viewportTransform);
                vpt[4] = center.left - frame.left;
                vpt[5] = center.top - frame.top;
                canvas.setViewportTransform(vpt);
                // console.log(scale, frame)
                canvas.zoomToPoint(centerPoint, scale);
                vpt = canvas.calcOffset().viewportTransform;
                store.updateZoom({
                    level: scale,
                    vpt: vpt
                });
            }
            resolve()
        }
    })
}

export const getColorFromObject = (obj, defaultColor = '#FFFFFF', pType = 'fill') => {
    if (!obj) return defaultColor;
    let fill;
    switch (pType) {
        case 'stroke':
            fill = obj.stroke;
            break;
        case 'shadow':
            fill = obj.shadow?.color || '#000000';
            break;
        case 'bg_color':
            fill = obj.backgroundColor || defaultColor;
            break;
        default:
            fill = obj.fill;
    }
    if (!fill) return defaultColor;
    if (typeof fill === 'string') return fill;
    if (fill.colorStops && Array.isArray(fill.colorStops)) {
        const stopsStr = fill.colorStops.map(s => `${s.color} ${Math.round(s.offset * 100)}%`).join(', ');
        if (fill.type === 'linear') {
            const { x1, y1, x2, y2 } = fill.coords || {};
            if (x1 !== undefined && y1 !== undefined && x2 !== undefined && y2 !== undefined) {
                const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
                const normalized = (90 - angle + 360) % 360;
                return `linear-gradient(${normalized}deg, ${stopsStr})`;
            }
            return `linear-gradient(0deg, ${stopsStr})`; // fallback
        }
        if (fill.type === 'radial') {
            return `radial-gradient(circle, ${stopsStr})`;
        }
    }
    return defaultColor;
};



export const changeZoom = (canvas, store, newZoom) => {
    let zm = parseFloat(newZoom * 100).toFixed();
    let minZoom = 10;
    let maxZoom = 1000;
    if (zm >= minZoom && zm <= maxZoom) {
        if (canvas) {
            const center = canvas.getCenter();
            const centerPoint = new fabric.Point(center.left, center.top);
            if (parseFloat(newZoom * 100).toFixed() >= 10) {
                canvas.zoomToPoint(centerPoint, newZoom);
                canvas.requestRenderAll();
            }
            store.updateZoom({
                level: newZoom,
                vpt: canvas.calcOffset().viewportTransform
            });
        }
    }
}

export function toolbarPossition() {
    let cw = document.getElementById('canvasWrapper');
    let tw = document.getElementById('toolbarWrapper');
    let left = 0;
    if (cw && tw) {
        // console.log(cw.clientWidth, tw.clientWidth);
        left = cw.clientWidth / 2;
        left -= tw.clientWidth / 2;
        // console.log(left);
    }
    // console.log(left);
    tw.style = `left: ${left}px`;
}

export function dropdownToggle(e) {
    let el = e.target;
    if (el.parentNode.getAttribute('dd-status') === 'open') {
        el.parentNode.removeAttribute('dd-status');
    } else {
        el.parentNode.setAttribute('dd-status', 'open');
    };
};

export function base64ToBlob(base64) {
    const byteString = atob(base64.split(',')[1]);
    const mimeString = base64.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
}

export const downloadFile = (instance, param) => {
    return new Promise((resolve, reject) => {
        let { canvas } = instance;
        canvas.discardActiveObject();
        canvas.renderAll();
        showLoader(true, 'Loading...');
        let vpt = canvas.calcOffset().viewportTransform;
        canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);

        setTimeout(() => {
            let objects = canvas.getObjects();
            let frameObject = objects.find((o) => o?.canvasFrame);
            let frame = {
                centerX: frameObject.left,
                centerY: frameObject.top,
                width: frameObject.width,
                height: frameObject.height
            };

            // Convert only position to unzoomed space
            let left = frame.centerX - (frame.width / 2);
            let top = frame.centerY - (frame.height / 2);

            // Keep width & height unchanged!
            let width = frame.width;
            let height = frame.height;

            // Export only that frame
            let croppedImage = canvas.toDataURL({
                format: param.type,
                left: left,
                top: top,
                width: width,
                height: height
            });

            canvas.setViewportTransform(vpt);

            if (param?.download) {
                //console.log(URL.createObjectURL(base64ToBlob(croppedImage)));
                let a = document.createElement('a');
                a.href = croppedImage;
                a.download = param.filename;
                a.click();
                resolve(1);
            } else {
                resolve(croppedImage);
            }
            showLoader(false, 'Loading...');
        }, 500);
    });
}

export const saveCanvas = async (instance, param = {}) => {
    let { canvas, store } = instance;
    showLoader(true, "Loading...");
    // --- FormData setup ---
    const formData = new FormData();
    formData.append("target", store.design._id);

    // --- if updating only the title ---
    if (param.title) {
        formData.append("title", param.title);

        let resp = await callApi({
            method: "POST",
            url: "editor/update-design",
            data: formData,
            isFormdata: true,
        });
        store.setDesignKey("title", param.title);
        showLoader(false, "Loading...");
        return resp;
    }
    // --- otherwise, save full design ---
    let image = await downloadFile(instance, {
        type: "png",
        download: false,
        filename: "image.png",
    });

    const objects = canvas.toJSON(editorConfig.customData);
    let imageBlob = base64ToBlob(image);

    let data = {
        dimension: store.design.dimension,
        imageData: {
            data: objects,
            renderCanvasSize: {
                width: canvas.width,
                height: canvas.height,
            },
        },
    };

    formData.append("title", store.design.title);
    formData.append("imageData", JSON.stringify(data.imageData));
    formData.append("dimension", JSON.stringify(data.dimension));
    formData.append("imageFile", imageBlob, "image.png");

    let resp = await callApi({
        method: "POST",
        url: "editor/update-design",
        data: formData,
        isFormdata: true,
    });

    showLoader(false, "Loading...");
    return resp;
};


export const getFontList = async (objects) => {
    let fonts = [];
    if (objects) {
        for (const element of objects) {
            let obj = element;
            if (obj.type === 'textbox') {
                if (obj?.props?.fontFamily) {
                    fonts.push(`${obj.props.fontFamily.family}:${obj.props.fontFamily.weights || obj.props.fontFamily.variants.join(',')}`);
                }
            }
            if (obj.type === 'group') {
                let s = await getFontList(obj.objects || obj._objects);
                // console.log(s);
                fonts = [
                    ...fonts,
                    ...s
                ];
            }
        }
    }
    return fonts;
}

export const fontLoads = async (instance, data) => {
    return new Promise(async (resolve, reject) => {
        // console.log(data);
        const editorData = data?.objects;
        // get fonts used in editor objects
        let fetchedFonts = [];
        if (editorData) {
            fetchedFonts = await getFontList(editorData);
        }
        const defaultFonts = [
            "Roboto:100,200,300,400,500,600,700,800,900"
        ];
        const families = Array.from(new Set([...defaultFonts, ...fetchedFonts]));
        if (families.length !== 0) {
            WebFont.load({
                google: { families: families, },
                active: () => {
                    // console.log("fonts loaded:", families);
                    resolve(1);
                },
                inactive: () => {
                    // console.log("fonts not loaded:", families);
                    resolve(1);
                },
            });
        } else {
            resolve(1);
        }
    });
};


export const waitFewSeconds = async (time) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve(1);
        }, time);
    });
}
const imageData = ({ height, width }) => {
    return {
        data: {
            version: "5.5.2",
            objects: [
                {
                    type: "rect",
                    version: "5.5.2",
                    originX: "center",
                    originY: "center",
                    left: width / 2,
                    top: height / 2,
                    width: width,
                    height: height,
                    fill: "#ffffff",
                    stroke: null,
                    strokeWidth: 1,
                    strokeDashArray: null,
                    strokeLineCap: "butt",
                    strokeDashOffset: 0,
                    strokeLineJoin: "miter",
                    strokeUniform: false,
                    strokeMiterLimit: 4,
                    scaleX: 1,
                    scaleY: 1,
                    angle: 0,
                    flipX: false,
                    flipY: false,
                    opacity: 1,
                    shadow: null,
                    visible: true,
                    backgroundColor: "",
                    fillRule: "nonzero",
                    paintFirst: "fill",
                    globalCompositeOperation: "source-over",
                    skewX: 0,
                    skewY: 0,
                    rx: 0,
                    ry: 0,
                    id: "fca0cdc5-4682-4143-9fac-36b0f5c7de58",
                    name: "Frame",
                    canvasFrame: true,
                    selectable: false,
                    hasControls: false,
                },
            ],
            background: "#F4F6FA",
        },
        renderCanvasSize: {
            width,
            height,
        },
    };
};
export const loadJsonData = async (instance, data, canvasSize) => {
    let { canvas, store } = instance;
    const editorData = data?.objects || imageData(canvasSize).data.objects;
    showCanvasLoader(true, 'Loading...');
    setIsUndoRedo(true);
    fabric.util.clearFabricFontCache();
    await fontLoads(instance, data);
    canvas.requestRenderAll();
    // let scaleX = canvas.width / store.design.imageData.renderCanvasSize.width;
    // let scaleY = canvas.height / store.design.imageData.renderCanvasSize.height;
    // let scale = Math.min(scaleX, scaleY);
    fabric.util.clearFabricFontCache();
    fabric.util.enlivenObjects(editorData, async function (objs) {
        for (let i = 0; i < objs.length; i++) {
            let obj = objs[i];
            if (obj?.canvasFrame) {
                obj.absolutePositioned = true;
                obj.objectCaching = false;
                obj.selectable = false;
                obj.hasControls = false;
                obj.evented = false;
                obj.scaleX = 1;
                obj.scaleY = 1;
            } else {
                if (obj.type === "textbox") {
                    obj.set({
                        dirty: true,
                        fontFamily: obj.fontFamily
                    });
                }
            }
            if (obj.isMask && obj.type === "group") {
                const maskImage = obj.getObjects().find(o => o.elementType === "mask");
                if (maskImage) {
                    maskImage.globalCompositeOperation = "source-atop";
                }
            }
            canvas.add(obj);
        }
        canvas.requestRenderAll();
        const frame = canvas.getObjects().find((o) => o.canvasFrame);
        if (frame && window.ImageEditor.setActiveObject) {
            window.ImageEditor.setActiveObject(frame);
        }
        await fitCanvas(canvas, store);
        setTimeout(() => {
            showCanvasLoader(false, 'Loading...');
            setIsUndoRedo(false);
        }, 200)
    });
}

export function createFabricObject(parsed) {
    return new Promise((resolve, reject) => {
        fabric.util.enlivenObjects([parsed], function (objects) {
            // Load the object onto the canvas
            let object = objects[0];
            object.id = uId();
            resolve(object);
        });
    })
}



export const getActiveObject = (canvas) => {
    if (!canvas) return null;
    const active = canvas.getActiveObject();
    if (active) return active;
    const frame = canvas.getObjects().find((o) => o.canvasFrame);
    return frame || null;
};
export function getActiveObjects(canvas) {
    if (!canvas) return [];
    const active = canvas.getActiveObject();
    if (!active) return [];
    if (active.type === "activeSelection" && active._objects) {
        return active._objects;
    }
    if (active.type === "group" && active._objects) {
        return active._objects;
    }
    return [active];
}


export const imageToBlob = async (imageUrl) => {
    try {
        // Fetch image data
        const response = await fetch(imageUrl);
        const blob = await response.blob();

        // Create Blob URL
        const blobUrl = URL.createObjectURL(blob);
        return blobUrl;
    } catch (error) {
        console.error('Error converting image URL to Blob URL:', error);
        return null;
    }
};

export const downloadImageByUrl = async (imageUrl, filename = "image.png") => {
    if (imageUrl) {
        // showLoader(true, "Downloading image...");

        let u = new URL(imageUrl);
        let url = '', name = filename;
        if (u.host == "" && u.protocol == "data:") {
            url = await imageToBlob(imageUrl);
        } else {
            //console.log(imageUrl)
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            url = window.URL.createObjectURL(new Blob([blob]));
            //url = imageUrl;
            name = imageUrl.split('/').pop();
        }

        let link = document.createElement('a');
        link.href = url;
        link.setAttribute("download", name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // showLoader(false);
    }
}







const parseCSSGradient = (cssGradient) => {
    try {
        const linearMatch = cssGradient.match(/linear-gradient\((.+)\)/i);
        const radialMatch = cssGradient.match(/radial-gradient\((.+)\)/i);
        const isRadial = Boolean(radialMatch);

        if (!linearMatch && !radialMatch) return null;

        let inner = (linearMatch || radialMatch)[1].trim();

        let angle = 0; // default angle for linear gradients

        if (isRadial) {
            const shapePositionRegex = /^(circle|ellipse)?\s*(at\s+[\w\s]+)?\s*,\s*/i;
            inner = inner.replace(shapePositionRegex, "");
        } else {
            const firstCommaIndex = inner.indexOf(",");
            if (firstCommaIndex !== -1) {
                const firstPart = inner.slice(0, firstCommaIndex).trim();
                const angleRegex = /^([0-9]+deg|[0-9]+rad|[0-9]+turn)$/i;
                const directionRegex = /^to\s+(left|right|top|bottom|left top|left bottom|right top|right bottom)$/i;

                if (angleRegex.test(firstPart)) {
                    // angle in degrees
                    if (firstPart.endsWith("deg")) angle = parseFloat(firstPart);
                    else if (firstPart.endsWith("rad")) angle = (parseFloat(firstPart) * 180) / Math.PI;
                    else if (firstPart.endsWith("turn")) angle = parseFloat(firstPart) * 360;
                    inner = inner.slice(firstCommaIndex + 1).trim();
                } else if (directionRegex.test(firstPart)) {
                    // convert direction keywords to degrees
                    const dirMap = {
                        "to top": 0,
                        "to top right": 45,
                        "to right top": 45,
                        "to right": 90,
                        "to bottom right": 135,
                        "to right bottom": 135,
                        "to bottom": 180,
                        "to bottom left": 225,
                        "to left bottom": 225,
                        "to left": 270,
                        "to top left": 315,
                        "to left top": 315,
                    };
                    angle = dirMap[firstPart.toLowerCase()] ?? 0;
                    inner = inner.slice(firstCommaIndex + 1).trim();
                }
            }
        }

        // split by commas not inside parentheses
        const parts = [];
        let current = "";
        let openParens = 0;
        for (let char of inner) {
            if (char === "(") openParens++;
            if (char === ")") openParens--;
            if (char === "," && openParens === 0) {
                parts.push(current.trim());
                current = "";
            } else {
                current += char;
            }
        }
        if (current) parts.push(current.trim());

        const colorStops = parts.map((stop, index) => {
            const lastSpace = stop.lastIndexOf(" ");
            let color, offset;

            if (lastSpace === -1) {
                color = stop;
                offset = index / (parts.length - 1);
            } else {
                color = stop.slice(0, lastSpace).trim();
                offset = parseFloat(stop.slice(lastSpace + 1)) / 100;
                if (isNaN(offset)) offset = index / (parts.length - 1);
            }
            return { offset, color };
        });

        return {
            type: isRadial ? "radial" : "linear",
            colorStops,
            angle: isRadial ? null : angle, // null for radial gradients
        };
    } catch (err) {
        console.warn("Failed to parse gradient:", err);
        return null;
    }
};



export const applyGradientOrColor = (obj, cssValue, propType = "fill", canvas) => {
    if (!obj || !cssValue) return;

    // Helper function for a single object
    const applyToSingle = (target) => {
        const gradientStr = cssValue.trim().toLowerCase();
        // ✅ Solid color case
        if (!gradientStr.startsWith("linear-gradient") && !gradientStr.startsWith("radial-gradient")) {
            if (propType === "shadow") {
                if (!target.shadow) target.set("shadow", { color: cssValue, blur: 5 });
                else target.shadow.color = cssValue;
            } else if (propType === "bg_color") {
                target.set("backgroundColor", cssValue);
            } else {
                target.set(propType, cssValue);
            }
            return;
        }
        // 👉 Gradient case
        const parsed = parseCSSGradient(cssValue);
        console.log(parsed);
        if (!parsed) return;

        let { colorStops, type, angle = 0 } = parsed;
        // After parsing angle
        if (isNaN(angle) || angle < 0 || angle > 360) {
            angle = 0;
        }

        const normalizedColorStops = colorStops.map(({ offset, color }) => ({
            offset,
            color: color.toLowerCase(),
        }));

        let gradientConfig;
        if (type === "radial") {
            gradientConfig = {
                type: "radial",
                gradientUnits: "percentage",
                coords: { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.5 },
                colorStops: normalizedColorStops,
            };
        } else {
            const angleRad = ((angle ?? 0) % 360) * (Math.PI / 180);
            const x1 = 0.5 - 0.5 * Math.cos(angleRad);
            const y1 = 0.5 - 0.5 * Math.sin(angleRad);
            const x2 = 0.5 + 0.5 * Math.cos(angleRad);
            const y2 = 0.5 + 0.5 * Math.sin(angleRad);
            gradientConfig = {
                type: "linear",
                gradientUnits: "percentage",
                coords: { x1, y1, x2, y2 },
                colorStops: normalizedColorStops,
            };
        }
        const gradient = new fabric.Gradient(gradientConfig);
        if (propType === "bg_color") {
            target.set("backgroundColor", normalizedColorStops[0]?.color || "#ffffff");
        } else if (propType === "shadow") {
            if (!target.shadow) target.set("shadow", { color: normalizedColorStops[0]?.color || "#000000", blur: 5 });
            else target.shadow.color = normalizedColorStops[0]?.color || "#000000";
        } else {
            target.set(propType, gradient);
        }
    };
    if (obj.type === "activeSelection" || obj.type === "group") {
        obj._objects?.forEach(child => applyToSingle(child));
    } else {
        applyToSingle(obj);
    }

    canvas.requestRenderAll();
};
