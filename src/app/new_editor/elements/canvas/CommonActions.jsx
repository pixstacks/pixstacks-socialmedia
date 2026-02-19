import { createGroup, deleteObject, duplicateObject, removeGroup, selectAllObjects, uId, editorConfig } from "../../helper";
import { useFabric } from "./FabricContext";
import { useHotkeys } from "react-hotkeys-hook";
import { useEffect, useRef } from "react";
import { useEditorStore } from "@/store/editorStore";
import { setIsUndoRedo } from "../toolbar/UndoRedo";
import { editorIndexDB } from "../../storeEditorDB";
// import { editorIndexDB } from "../../storeIndexDB";

const CommonActions = () => {
    const canvas = useFabric();
    const store = useEditorStore((state) => state);

    // Keyboard shortcut
    useHotkeys("delete", () => {
        if (canvas) {
            deleteObject(canvas);
        }
    }, { preventDefault: true });

    useHotkeys("ctrl + a", () => {
        if (canvas) {
            selectAllObjects(canvas);
        }
    }, { preventDefault: true });

    useHotkeys("ctrl + d", () => {
        if (canvas) {
            duplicateObject(canvas);
        }
    }, { preventDefault: true });

    useHotkeys("ctrl + g", () => {
        if (canvas) {
            createGroup(canvas);
        }
    }, { preventDefault: true });

    useHotkeys("ctrl + shift + g", () => {
        if (canvas) {
            removeGroup(canvas);
        }
    }, { preventDefault: true });



    const { setActiveObject, setActiveObjectPosition } = window?.ImageEditor || {};
    const imagemask = useRef(null);

    useEffect(() => {
        if (!canvas) return;

        const getBounds = (object) => {
            if (!object) return null;

            const frame = canvas.getObjects().find((o) => o.canvasFrame);
            if (!frame) return null;

            const frameBounds = frame.getBoundingRect(true, true);
            const objBounds = object.getBoundingRect(true, true);

            return {
                left: (objBounds.left - frameBounds.left).toFixed(),
                top: (objBounds.top - frameBounds.top).toFixed(),
                width: objBounds.width.toFixed(),
                height: objBounds.height.toFixed(),
                angle: parseInt(object?.angle?.toFixed() || 0),
            };
        };

        const UpdateDOM = (object) => {
            const pos = getBounds(object);
            if (!pos) return;
            const updateInput = (id, value) => {
                const el = document.getElementById(id);
                if (el) el.value = value;
            };
            updateInput("pos-x", pos.left);
            updateInput("pos-y", pos.top);
            updateInput("pos-w", pos.width);
            updateInput("pos-h", pos.height);
            updateInput("pos-angle", pos.angle);
        }

        const updateReactState = (obj) => {
            if (!obj) return;
            const pos = getBounds(obj);
            if (pos) {
                setActiveObjectPosition(pos);
            }
        };

        const updateFromObject = (obj) => {
            if (!obj) return;
            obj.type = obj.type
            obj.opacity = (obj.opacity ?? 1)
            obj.fill = obj.fill || "#FFFFFF"
            obj.lineHeight = obj.lineHeight ?? 1.2
            obj.fontSize = parseInt(obj.fontSize || 12)
            obj.fontWeight = obj.fontWeight || 400
            obj.charSpacing = obj.charSpacing ?? 0
            obj.textAlign = obj.textAlign ?? "left"
            obj.fontStyle = obj.fontStyle ?? "normal"
            obj.strokeStatus = !!(obj.stroke && obj.strokeWidth > 0)
            obj.shadowStatus = !!obj.shadow
            store.setActiveProperty('default');
            setActiveObject(obj || null);
            updateReactState(obj);
        };

        const handleSelection = (e) => {
            if (e.selected?.length > 0) {
                const activeObj = canvas.getActiveObject();
                if (activeObj && activeObj.type === "activeSelection") {
                    activeObj._objects.forEach(child => {
                        updateFromObject(child);
                    });
                    setActiveObject({
                        type: "activeSelection",
                        ...activeObj,
                    });
                    setActiveObjectPosition(getBounds(activeObj));
                } else {
                    updateFromObject(e.selected[0]);
                    setActiveObject(e.selected[0]);
                    setActiveObjectPosition(getBounds(e.selected[0]));
                }
            } else {
                const frame = canvas.getObjects().find((o) => o.canvasFrame);
                if (frame) {
                    setActiveObject(frame);
                    setActiveObjectPosition(getBounds(frame));
                } else {
                    setActiveObject(null);
                    setActiveObjectPosition(null);
                }
            }
        };

        const handleObjectChange = (e) => {
            if (!e.target) return;
            UpdateDOM(e.target);
        };

        const handleObjectModified = (e) => {
            if (!e.target) return;
            updateReactState(e.target);
        };

        const handleObjectMoving = (e) => {
            const target = e.target;
            if (!target || target.type !== "image" || target.isFrame) return;

            const frames = canvas.getObjects().filter(o => o.isFrame);
            frames.forEach(frame => {
                const isOverlapping = target.intersectsWithObject(frame);
                if (isOverlapping) {
                    target.set({ opacity: 0.5 });
                } else {
                    target.set({ opacity: 1 });
                    frame.set({ stroke: null, strokeWidth: 0 });
                }
                target.dirty = true;
                frame.dirty = true;
            });
            canvas.requestRenderAll();
        };

        const handleMouseUp = async (e) => {
            if (e.target?.type === "image" && e.target?.isFrame !== true) {
                canvas.forEachObject((obj) => {
                    if (obj !== e.target && obj.isFrame === true && !obj.oldImageUrl) {
                        const isOverlapping = obj.intersectsWithObject(e.target);
                        if (isOverlapping) {
                            const { left, top, scaleY, height } = obj;
                            setTimeout(() => {
                                const frame = canvas.getObjects().find(o => o.canvasFrame);
                                const droppedImageUrl = e.target.imageUrl;
                                fabric.Image.fromURL(droppedImageUrl, (maskImg) => {
                                    {
                                        const { left, top, width, height, scaleX, scaleY } = e.target;
                                        // console.log(left, top, width, height);
                                        maskImg.set({
                                            left: left || 0,
                                            top: top || 0,
                                            width: width,
                                            height: height,
                                            scaleX: scaleX || 1,
                                            scaleY: scaleY || 1,
                                            id: e.target.id,
                                            hasRotatingPoint: false,
                                            imageUrl: droppedImageUrl,
                                            type: "image",
                                            globalCompositeOperation: "source-atop",
                                            opacity: 1,
                                        });
                                    }
                                    obj.set({
                                        left,
                                        top,
                                        selectable: true,
                                        draggable: true,
                                    });
                                    const group = new fabric.Group([obj, maskImg], {
                                        id: obj.id,
                                        isMask: true,
                                        layout: "clip-path",
                                    });
                                    group.clipPath = frame;
                                    setIsUndoRedo(true);
                                    canvas.add(group).setActiveObject(group);
                                    canvas.remove(obj);
                                    canvas.remove(e.target);
                                    canvas.renderAll();
                                    editorIndexDB.addAction({
                                        type: "mask-add",
                                        data: {
                                            groupId: group.id,
                                            frameId: obj.id,
                                            imageId: e.target.id,
                                            imageUrl: droppedImageUrl,
                                            left,
                                            top,
                                            height,
                                            scaleY,
                                        },
                                        timestamp: new Date().toISOString(),
                                    });
                                    setIsUndoRedo(false);
                                    window?.ImageEditor?.saveCanvasOldHistory();
                                }, { crossOrigin: "anonymous" });
                            }, 200);

                            return; // Stop after first matching frame
                        }
                    }
                });
            }
        };



        // const setImage = async (e) => {
        //     const object = canvas.getActiveObject();
        //     if (!object) return;
        //     if (object._objects?.length > 0) {
        //         if (object.type === "group") {
        //             const items = object._objects;
        //             object._restoreObjectsState();
        //             canvas.remove(object);
        //             items.forEach((item, index) => {
        //                 canvas.add(item);
        //                 item.borderColor = "red";
        //                 if (item.globalCompositeOperation) {
        //                     item.set({ opacity: 0.8 });
        //                     item.dirty = true;
        //                 }
        //                 item.set({ gid: object.gid });
        //             });
        //             imagemask.current = items[0]?.mid;
        //             object.dirty = true;
        //             canvas.renderAll();
        //         } else {
        //             const pointer = canvas.getPointer(e.e);
        //             const all = object._objects || [];
        //             if (all[0]?.gid) currentGroup.current = all[0].gid;
        //             all.forEach((item) => {
        //                 if (
        //                     pointer.x >= item.left &&
        //                     pointer.x <= item.left + item.width * item.scaleX &&
        //                     pointer.y >= item.top &&
        //                     pointer.y <= item.top + item.height * item.scaleY
        //                 ) {
        //                     canvas.setActiveObject(item);
        //                 }
        //             });
        //             canvas.renderAll();
        //         }
        //     }
        // };

        const handleKeyDown = (event) => {
            const activeEl = document.activeElement;
            const isTyping =
                activeEl &&
                (activeEl.tagName === "INPUT" ||
                    activeEl.tagName === "TEXTAREA" ||
                    activeEl.isContentEditable);
            if (isTyping) return;
            const activeObj = canvas.getActiveObject();
            if (!activeObj) return;
            // Don't hijack when editing a text object
            if (activeObj.isEditing) return;

            let moved = false;
            const step = event.ctrlKey ? 10 : 2;

            switch (event.key) {
                case "ArrowUp":
                    activeObj.top -= step;
                    moved = true;
                    break;
                case "ArrowDown":
                    activeObj.top += step;
                    moved = true;
                    break;
                case "ArrowLeft":
                    activeObj.left -= step;
                    moved = true;
                    break;
                case "ArrowRight":
                    activeObj.left += step;
                    moved = true;
                    break;
                default:
                    break;
            }

            if (moved) {
                event.preventDefault();
                activeObj.setCoords();
                canvas.requestRenderAll();
                // fire modified so your existing listeners update state
                canvas.fire("object:modified", { target: activeObj });

                // keep DOM inputs in sync
                const elX = document.getElementById("pos-x");
                const elY = document.getElementById("pos-y");
                if (elX) elX.value = Math.round(activeObj.left ?? 0);
                if (elY) elY.value = Math.round(activeObj.top ?? 0);

                if (window?.ImageEditor?.setActiveObjectPosition) {
                    window.ImageEditor.setActiveObjectPosition({
                        left: Math.round(activeObj.left ?? 0),
                        top: Math.round(activeObj.top ?? 0),
                        width: Math.round((activeObj.width || 0) * (activeObj.scaleX || 1)),
                        height: Math.round((activeObj.height || 0) * (activeObj.scaleY || 1)),
                        angle: Math.round(activeObj.angle || 0),
                    });
                }
            }
        };

        canvas.on("selection:created", handleSelection);
        canvas.on("selection:updated", handleSelection);
        canvas.on("selection:cleared", handleSelection);
        canvas.on("object:moving", handleObjectChange);
        canvas.on("object:scaling", handleObjectChange);
        canvas.on("object:rotating", handleObjectChange);
        canvas.on("object:modified", handleObjectModified);

        canvas.on("object:moving", handleObjectMoving);
        canvas.on("mouse:up", handleMouseUp);
        // canvas.on({ "mouse:`dblclick`": setImage });

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            canvas.off("selection:created", handleSelection);
            canvas.off("selection:updated", handleSelection);
            canvas.off("selection:cleared", handleSelection);
            canvas.off("object:moving", handleObjectChange);
            canvas.off("object:scaling", handleObjectChange);
            canvas.off("object:rotating", handleObjectChange);
            canvas.off("object:modified", handleObjectModified);

            canvas.off("object:moving", handleObjectMoving);
            canvas.off("mouse:up", handleMouseUp);
            // canvas.off({ "mouse:dblclick": setImage });

            window.removeEventListener("keydown", handleKeyDown);

        };
    }, [canvas]);

    return null;
};

export default CommonActions;
