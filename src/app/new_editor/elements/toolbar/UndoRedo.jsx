import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { useFabric } from '../canvas/FabricContext';
import { editorIndexDB } from '../../storeEditorDB';
import styles from './Toolbar.module.css';
import { Undo2, Redo2 } from 'lucide-react';
import { Tooltip } from '@mui/material';
import lodash from "lodash";
import { unMaskElement } from '../../helper';
import { useHotkeys } from 'react-hotkeys-hook';


let isUndoRedo = false;
export const setIsUndoRedo = (val) => {
    isUndoRedo = val;
}
const customProps = ["id", "name", "props", "canvasFrame", "mid", "imageUrl", "oldImageUrl", "gid", "isMask", "isFrame", "isPxSvg", "isPxMask", "lockElement", "lockElement", "selectable", "hasControls", "fillImageUrl", "fillType"];
const UndoRedo = forwardRef((props, ref) => {
    const [hasUndo, setHasUndo] = useState(false);
    const [hasRedo, setHasRedo] = useState(false);
    const canvas = useFabric();
    const editorId = window?.ImageEditor?.editorId || "";
    const restoreObjectsSafe = (data) => {
        const frame = canvas.getObjects().find((o) => o.canvasFrame);

        return new Promise((resolve) => {
            if (!data) return resolve(null);
            // ActiveSelection (multiple selected objects)
            if (data.type === "activeSelection" && Array.isArray(data.objects)) {
                fabric.util.enlivenObjects(data.objects, (enlivened) => {
                    const sel = new fabric.ActiveSelection(enlivened, { canvas });
                    if (typeof data.left !== "undefined") sel.left = data.left;
                    if (typeof data.top !== "undefined") sel.top = data.top;
                    sel.setCoords();
                    resolve(sel);
                });
                return;
            }
            // Group (like SVG, with nested objects)
            if ((data.type === "group" || Array.isArray(data.objects)) && data.isMask !== true) {
                fabric.util.enlivenObjects(data.objects || [], (enlivened) => {
                    const props = { ...data };
                    delete props.objects;
                    const group = new fabric.Group(enlivened, props);
                    // restore clipPath if present
                    if (data.clipPath) {
                        fabric.util.enlivenObjects([data.clipPath], (clipObjs) => {
                            group.clipPath = frame;
                            if (data.id) group.set("id", data.id);
                            group.setCoords();
                            resolve(group);
                        });
                    } else {
                        if (data.id) group.set("id", data.id);
                        group.setCoords();
                        resolve(group);
                    }
                });
                return;
            }
            // Single object
            fabric.util.enlivenObjects([data], (objs) => {
                const obj = objs && objs[0] ? objs[0] : null;
                if (!obj) return resolve(null);
                // if serialized had its own clipPath, restore it
                if (data.clipPath) {
                    fabric.util.enlivenObjects([data.clipPath], (clipObjs) => {
                        obj.clipPath = frame;
                        resolve(obj);
                    });
                } else {
                    // fallback: if it's supposed to stick inside a frame
                    if (frame) obj.clipPath = frame;
                    resolve(obj);
                }
            });
        });
    };


    const serializeForHistory = (obj) => {
        if (!obj) return null;
        if ((obj.type === 'group' || obj.objects) && !obj.isPxSvg) {
            return obj.toObject([...customProps, 'objects']);
        }
        return obj.toObject(customProps);
    };
    const undo = async () => {
        isUndoRedo = true;
        const activeObj = canvas.getActiveObject();
        if (activeObj && (activeObj.type === "activeSelection")) {
            canvas.discardActiveObject();
            canvas.requestRenderAll();
        }
        const { action, remainingUndo } = await editorIndexDB.undo();
        if (!action) {
            isUndoRedo = false;
            return;
        }
        // console.log("undo", action.type);
        switch (action.type) {
            case "add": {
                action.data.forEach(item => {
                    const objToRemove = canvas.getObjects().find(o => o.id === item.id);
                    if (objToRemove) canvas.remove(objToRemove);
                });
                break;
            }
            case "remove": {
                await Promise.all(action.data.map(async (item) => {
                    const obj = await restoreObjectsSafe(item);
                    canvas.add(obj);
                    obj.setCoords();
                }));
                break;
            }
            case "modify": {
                await Promise.all(action.data.map(async (item) => {
                    const target = canvas.getObjects().find(o => o.id === item.id);
                    if (target) {
                        if (!target.canvasFrame) {
                            canvas.remove(target);
                            const obj = await restoreObjectsSafe(item.previousState);
                            canvas.add(obj);
                            obj.setCoords();
                        } else {
                            // Special handling for frame
                            const updatedProps = item.previousState;
                            // console.log(updatedProps)

                            if (updatedProps.fill) {
                                // 🎨 Gradient fill
                                if (updatedProps?.fill?.type && updatedProps?.fill?.colorStops) {
                                    const stops = updatedProps.fill.colorStops.map(cs => ({
                                        offset: cs.offset,
                                        color: cs.color || "#ffffff",
                                    }));
                                    const grad = new fabric.Gradient({
                                        type: updatedProps.fill.type,
                                        gradientUnits: updatedProps.fill.gradientUnits || "percentage",
                                        coords: updatedProps.fill.coords || { x1: 0, y1: 0, x2: 1, y2: 0 },
                                        colorStops: stops,
                                        gradientTransform: updatedProps.fill.gradientTransform || null,
                                        offsetX: updatedProps.fill.offsetX || 0,
                                        offsetY: updatedProps.fill.offsetY || 0
                                    });
                                    target.set("fill", grad);

                                    // 🖼️ Image fill (pattern)
                                } else if (updatedProps.fillType === "pattern" && updatedProps.fillImageUrl) {
                                    // console.log("come here....")
                                    const frame = canvas.getObjects().find(o => o.canvasFrame);
                                    if (!frame) return; // no frame, nothing to do
                                    fabric.Image.fromURL(
                                        updatedProps.fillImageUrl,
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
                                                fillImageUrl: updatedProps.fillImageUrl,
                                            });
                                            canvas.requestRenderAll();

                                        },
                                        { crossOrigin: "anonymous" }
                                    );
                                    // 🎨 Solid color
                                } else if (typeof updatedProps.fill === "string") {
                                    target.set("fill", updatedProps.fill);
                                }
                            }

                            target.setCoords();
                        }
                    } else {
                        const obj = await restoreObjectsSafe(item.previousState);
                        canvas.add(obj);
                        obj.setCoords();
                    }
                }));
                break;
            }
            case "group-add": {
                // console.log("run here", action.data[0])
                await Promise.all(action.data.map(async (item) => {
                    const group = canvas.getObjects().find(o => o.id === item.id && o.type === "group");
                    // console.dir("group", group)
                    if (group) {
                        const selection = group.toActiveSelection();
                        canvas.setActiveObject(selection);
                        canvas.discardActiveObject();
                        canvas.requestRenderAll();
                    }
                }));
                break;
            }
            case "group-remove": {
                await Promise.all(action.data.map(async (item) => {
                    const objects = item.objectIds
                        ?.map(id => canvas.getObjects().find(o => o.id === id))
                        .filter(Boolean);
                    if (objects?.length > 0) {
                        objects.forEach(obj => canvas.remove(obj));
                        const group = new fabric.Group(objects, { id: item.id });
                        canvas.add(group);
                        canvas.setActiveObject(group);
                        window?.ImageEditor?.setActiveObject(group);
                        group.setCoords();
                    }
                }));
                break;
            }
            case "mask-add": {
                const { groupId } = action.data;
                await unMaskElement(canvas, groupId);
                break;
            }
            case "mask-remove": {
                // action.data = [group, restoredImage, restoredFrame]
                const [groupJSON, imageJSON, frameJSON] = action.data;
                // remove restored image + frame
                [imageJSON, frameJSON].forEach((json) => {
                    const obj = canvas.getObjects().find((o) => o.id === json.id);
                    if (obj) canvas.remove(obj);
                });

                // re-add the masked group
                const groupObj = await restoreObjectsSafe(groupJSON);
                canvas.add(groupObj);
                groupObj.setCoords();
                break;
            }
        }

        canvas.renderAll();
        remainingUndo <= 0 && setHasUndo(false);
        setHasRedo(true);
        isUndoRedo = false;
    };


    const redo = async () => {
        isUndoRedo = true;
        const activeObj = canvas.getActiveObject();
        if (activeObj && (activeObj.type === "activeSelection")) {
            canvas.discardActiveObject();
            canvas.requestRenderAll();
        }
        const { action, remainingRedo } = await editorIndexDB.redo();
        if (!action) {
            isUndoRedo = false;
            return;
        }
        switch (action.type) {
            case "add": {
                await Promise.all(action.data.map(async (item) => {
                    const obj = await restoreObjectsSafe(item);
                    canvas.add(obj);
                    obj.setCoords();
                }));
                canvas.renderAll();
                break;
            }
            case "remove": {
                action.data.forEach(item => {
                    const objToRemove = canvas.getObjects().find(o => o.id === item.id);
                    if (objToRemove) canvas.remove(objToRemove);
                });
                canvas.renderAll();
                break;
            }
            case "modify": {
                await Promise.all(action.data.map(async (item) => {
                    const target = canvas.getObjects().find(o => o.id === item.id);
                    if (target) {
                        if (!target.canvasFrame) {
                            canvas.remove(target);
                            const obj = await restoreObjectsSafe(item.currentState);
                            canvas.add(obj);
                            obj.setCoords();
                        } else {
                            const updatedProps = item.currentState;

                            if (updatedProps.fill) {
                                if (updatedProps.fill.type && updatedProps.fill.colorStops) {
                                    const stops = updatedProps.fill.colorStops.map(cs => ({
                                        offset: cs.offset,
                                        color: cs.color || "#ffffff",
                                    }));
                                    const grad = new fabric.Gradient({
                                        type: updatedProps.fill.type,
                                        gradientUnits: updatedProps.fill.gradientUnits || "percentage",
                                        coords: updatedProps.fill.coords || { x1: 0, y1: 0, x2: 1, y2: 0 },
                                        colorStops: stops,
                                        gradientTransform: updatedProps.fill.gradientTransform || null,
                                        offsetX: updatedProps.fill.offsetX || 0,
                                        offsetY: updatedProps.fill.offsetY || 0
                                    });
                                    target.set("fill", grad);
                                } else if (updatedProps.fillType === "pattern" && updatedProps.fillImageUrl) {
                                    const frame = canvas.getObjects().find(o => o.canvasFrame);
                                    if (!frame) return; // no frame, nothing to do
                                    fabric.Image.fromURL(
                                        updatedProps.fillImageUrl,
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
                                                fillImageUrl: updatedProps.fillImageUrl,
                                            });
                                            canvas.requestRenderAll();

                                        },
                                        { crossOrigin: "anonymous" }
                                    );

                                    // 🎨 Solid color
                                } else if (typeof updatedProps.fill === "string") {
                                    target.set("fill", updatedProps.fill);
                                }
                            }

                            target.setCoords();
                        }
                    } else {
                        const obj = await restoreObjectsSafe(item.currentState);
                        canvas.add(obj);
                        obj.setCoords();
                    }
                }));
                canvas.renderAll();
                break;
            }

            case "group-add": {
                // console.log("Redo group-add...");
                await Promise.all(action.data.map(async (item) => {
                    setIsUndoRedo(true);
                    const objects = item.objectIds
                        .map(id => canvas.getObjects().find(o => o.id === id))
                        .filter(Boolean);
                    if (objects.length) {
                        objects.forEach(obj => canvas.remove(obj));
                        const group = new fabric.Group(objects, { id: item.id });
                        canvas.add(group);
                        group.setCoords();
                        canvas.renderAll();
                    }
                    setIsUndoRedo(false);
                }));

                break;
            }
            case "group-remove": {
                await Promise.all(action.data.map(async (item) => {
                    const group = canvas.getObjects().find(o => o.id === item.id && o.type === "group");
                    if (group) {
                        const selection = group.toActiveSelection();
                        canvas.remove(group);
                        canvas.add(selection);
                        canvas.setActiveObject(selection);
                        window?.ImageEditor?.setActiveObject(selection);
                        selection.setCoords();
                    }
                }));
                canvas.renderAll();
                break;
            }
            case "mask-add": {
                const { groupId, frameId, imageId, imageUrl, left, top, height, scaleY } = action.data;
                const frame = canvas.getObjects().find(o => o.id === frameId);
                if (!frame) return;
                await new Promise((resolve) => {
                    fabric.Image.fromURL(imageUrl, (maskImg) => {
                        maskImg.set({
                            left,
                            top,
                            id: imageId,
                            hasRotatingPoint: false,
                            imageUrl,
                            oldImageUrl: frame.imageUrl,
                            type: "image",
                            globalCompositeOperation: "source-atop",
                            opacity: 1,
                        });
                        frame.set({
                            left,
                            top,
                            strokeUniform: true,
                            objectCaching: false,
                            selectable: true,
                            draggable: true,
                            opacity: 1,
                        });
                        maskImg.scaleToHeight(height * scaleY);
                        const group = new fabric.Group([frame, maskImg], {
                            id: groupId,
                            isMask: true,
                            layout: "clip-path",
                            imageFormat: "image",
                        });
                        if (frame.canvasFrame) group.clipPath = frame;
                        setIsUndoRedo(true);
                        const frameObj = canvas.getObjects().find(o => o.id === frameId);
                        const image = canvas.getObjects().find(o => o.id === imageId);
                        if (image) { canvas.remove(image) }
                        canvas.add(group).setActiveObject(group).renderAll();
                        if (frameObj) { canvas.remove(frame) }
                        setIsUndoRedo(false);
                        resolve();
                    }, { crossOrigin: "anonymous" });
                });
                break;
            }

        }

        remainingRedo <= 0 && setHasRedo(false);
        setHasUndo(true);
        isUndoRedo = false;
    };




    const objectRef = useRef(null);
    const handleSelect = (e) => {
        if (isUndoRedo) return;
        let obj = e?.target || canvas.getActiveObject();
        if (!obj) { obj = canvas.getObjects().find((o) => o.canvasFrame); }
        if (!obj) { objectRef.current = null; return; }
        // Store top-level/serialized object (group/selection-aware)
        objectRef.current = serializeForHistory(obj);
        // console.log("handleSelect called", obj);
    };

    const handleAdd = async (e) => {
        if (isUndoRedo) return;
        // console.log("handleAdd called", e.target);
        const obj = e.target;
        if (!obj || obj.canvasFrame || obj._restored) return;
        if (!obj || obj.canvasFrame) return;
        const action = {
            type: "add",
            data: [obj.toObject(customProps)],
        };
        await editorIndexDB.addAction(action);
        setHasUndo(true);
        setHasRedo(false);
    };

    const handleModify = async (e) => {
        // console.log("handleModify")
        if (isUndoRedo) return;
        let obj = e?.target || canvas?.getActiveObject() || (e?.getActiveObject && e.getActiveObject());
        if (!obj) { obj = canvas.getObjects().find((o) => o.canvasFrame); }
        if (!obj) return;
        const topObj = (obj.group ? obj.group : obj);
        const currentState = lodash.cloneDeep(serializeForHistory(topObj));
        const previousState = lodash.cloneDeep(objectRef.current || currentState);

        const action = {
            type: "modify",
            data: [{
                id: topObj.id || null,
                previousState,
                currentState,
            }],
            timestamp: new Date().toISOString(),
        };

        await editorIndexDB.addAction(action);
        objectRef.current = currentState;
        // console.log("handleModify Called")
        setHasUndo(true);
        setHasRedo(false);
    };
    window.ImageEditor.saveCanvasNewHistory = handleModify;
    window.ImageEditor.saveCanvasOldHistory = handleSelect;
    window.ImageEditor.setHasUndo = setHasUndo;
    useImperativeHandle(ref, () => ({
        handleModify,
        handleSelect,
    }));
    useEffect(() => {
        if (!canvas) return;
        canvas.on("object:added", handleAdd);
        // canvas.on("selection:created", handleSelect);
        canvas.on("selection:updated", handleSelect);
        canvas.on("object:modified", handleModify);
        return () => {
            canvas.off("object:added", handleAdd);
            // canvas.off("selection:created", handleSelect);
            canvas.off("selection:updated", handleSelect);
            canvas.off("object:modified", handleModify);
        };
    }, [canvas, editorId]);
    useHotkeys("ctrl + z", () => {
        undo();
    }, { preventDefault: true });

    useHotkeys("ctrl + y", () => {
        redo();
    }, { preventDefault: true });
    return (
        <div className={styles.toolbar_undo_redo}>
            <Tooltip title="Ctrl + Z" placement='top' arrow disableInteractive>
                <div className={styles.toolbar_undo_redo_item + ' ' + (hasUndo ? styles.active : styles.disabled)} onClick={() => undo()}>
                    <Undo2 size={16} /> Undo
                </div>
            </Tooltip>
            <Tooltip title="Ctrl + Y" placement='top' arrow disableInteractive>
                <div className={styles.toolbar_undo_redo_item + ' ' + (hasRedo ? styles.active : styles.disabled)} onClick={() => redo()}>
                    <Redo2 size={16} /> Redo
                </div>
            </Tooltip>
        </div>
    )
})

export default UndoRedo



// import { useState, useRef, useEffect } from 'react'
// import { useFabric } from '../canvas/FabricContext';
// import styles from './Toolbar.module.css';
// import { Undo2, Redo2 } from 'lucide-react';
// import { Tooltip } from '@mui/material';
// import _ from "lodash";

// let isUndoRedo = false;
// export const setIsUndoRedo = (val) => {
//     isUndoRedo = val;
// };

// const customProps = [
//     "id", "props", "canvasFrame", "mid", "imageUrl",
//     "oldImageUrl", "gid", "isMask", "isFrame", "elementType",
// ];

// const UndoRedo = () => {
//     const [hasUndo, setHasUndo] = useState(false);
//     const [hasRedo, setHasRedo] = useState(false);
//     const canvas = useFabric();

//     // In-memory history
//     const undoRef = useRef([]);
//     const redoRef = useRef([]);
//     const objectRef = useRef(null);

//     const restoreObjectsSafe = (data) => {
//         return new Promise((resolve) => {
//             fabric.util.enlivenObjects([data], (objs) => {
//                 objs.forEach((obj) => {
//                     if (obj.clipPath && !(obj.clipPath instanceof fabric.Object)) {
//                         fabric.util.enlivenObjects([obj.clipPath], (cp) => {
//                             obj.clipPath = cp[0];
//                             obj._restored = true;
//                             resolve(obj);
//                         });
//                     } else {
//                         obj._restored = true;
//                         resolve(obj);
//                     }
//                 });
//             });
//         });
//     };
//     const editorDB = {
//         addAction: async (action) => {
//             undoRef.current.push(action);
//             redoRef.current = []; // clear redo
//             setHasUndo(true);
//             setHasRedo(false);
//         }
//     }
//     const addAction = (action) => {
//         undoRef.current.push(action);
//         redoRef.current = []; // clear redo
//         setHasUndo(true);
//         setHasRedo(false);
//     };

//     const undo = async () => {
//         if (!undoRef.current.length) return;
//         isUndoRedo = true;
//         const action = undoRef.current.pop();
//         redoRef.current.push(lodash.cloneDeep(action));
//         switch (action.type) {
//             case "add": {
//                 await Promise.all(action.data.forEach(item => {
//                     const objToRemove = canvas.getObjects().find(o => o.id === item.id);
//                     if (objToRemove) canvas.remove(objToRemove);
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//             case "remove": {
//                 await Promise.all(action.data.map(async (item) => {
//                     const obj = await restoreObjectsSafe(item);
//                     canvas.add(obj);
//                     obj.setCoords();
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//             case "modify": {
//                 await Promise.all(action.data.map(async (item) => {
//                     const target = canvas.getObjects().find(o => o.id === item.id);
//                     if (target) canvas.remove(target);
//                     const obj = await restoreObjectsSafe(item.previousState);
//                     canvas.add(obj);
//                     obj.setCoords();
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//         }
//         setHasUndo(undoRef.current.length > 0);
//         setHasRedo(redoRef.current.length > 0);
//         isUndoRedo = false;
//     };

//     const redo = async () => {
//         if (!redoRef.current.length) return;
//         isUndoRedo = true;

//         const action = redoRef.current.pop();
//         undoRef.current.push(lodash.cloneDeep(action));

//         switch (action.type) {
//             case "add": {
//                 await Promise.all(action.data.map(async (item) => {
//                     const obj = await restoreObjectsSafe(item);
//                     canvas.add(obj);
//                     obj.setCoords();
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//             case "remove": {
//                 await Promise.all(action.data.forEach(item => {
//                     const objToRemove = canvas.getObjects().find(o => o.id === item.id);
//                     if (objToRemove) canvas.remove(objToRemove);
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//             case "modify": {
//                 await Promise.all(action.data.map(async (item) => {
//                     const target = canvas.getObjects().find(o => o.id === item.id);
//                     if (target) canvas.remove(target);
//                     const obj = await restoreObjectsSafe(item.currentState);
//                     canvas.add(obj);
//                     obj.setCoords();
//                 }));
//                 canvas.renderAll();
//                 break;
//             }
//         }
//         setHasUndo(undoRef.current.length > 0);
//         setHasRedo(redoRef.current.length > 0);
//         isUndoRedo = false;
//     };

//     const handleSelect = () => {
//         if (isUndoRedo) return;
//         const obj = canvas.getActiveObject();
//         if (!obj) {
//             objectRef.current = null;
//             return;
//         }
//         objectRef.current = obj.toObject(customProps);
//     };

//     const handleAdd = (e) => {
//         if (isUndoRedo) return;
//         const obj = e.target;
//         if (!obj || obj.canvasFrame || obj._restored) return;
//         const action = {
//             type: "add",
//             data: [obj.toObject(customProps)],
//         };
//         editorDB.addAction(action);
//     };

//     const handleModify = (e) => {
//         if (isUndoRedo) return;
//         const obj = e?.target || canvas.getActiveObject();
//         if (!obj) return;
//         const currentObject = lodash.cloneDeep(obj.toObject(customProps));
//         const action = {
//             type: "modify",
//             data: [{
//                 id: obj.id,
//                 previousState: lodash.cloneDeep(objectRef.current),
//                 currentState: currentObject,
//             }],
//             timestamp: new Date().toISOString(),
//         };
//         editorDB.addAction(action);
//         objectRef.current = currentObject;
//     };


//     window.ImageEditor.saveCanvasNewHistory = handleModify;
//     window.ImageEditor.saveCanvasOldHistory = handleSelect;

//     useEffect(() => {
//         if (!canvas) return;
//         canvas.on("object:added", handleAdd);
//         canvas.on("selection:created", handleSelect);
//         canvas.on("selection:updated", handleSelect);
//         canvas.on("object:modified", handleModify);
//         return () => {
//             canvas.off("object:added", handleAdd);
//             canvas.off("selection:created", handleSelect);
//             canvas.off("selection:updated", handleSelect);
//             canvas.off("object:modified", handleModify);
//         };
//     }, [canvas]);

//     return (
//         <div className={styles.toolbar_undo_redo}>
//             <Tooltip title="Ctrl + Z" placement='top' arrow disableInteractive>
//                 <div
//                     className={styles.toolbar_undo_redo_item + ' ' + (hasUndo ? styles.active : styles.disabled)}
//                     onClick={undo}
//                 >
//                     <Undo2 size={16} /> Undo
//                 </div>
//             </Tooltip>
//             <Tooltip title="Ctrl + Y" placement='top' arrow disableInteractive>
//                 <div
//                     className={styles.toolbar_undo_redo_item + ' ' + (hasRedo ? styles.active : styles.disabled)}
//                     onClick={redo}
//                 >
//                     <Redo2 size={16} /> Redo
//                 </div>
//             </Tooltip>
//         </div>
//     );
// };

// export default UndoRedo;
