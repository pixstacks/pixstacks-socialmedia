import svg from "@/app/assets/icons/svg";
import { createGroup, deleteObject, duplicateObject, removeGroup, unMaskElement } from "@/app/new_editor/helper";
import { Tooltip } from "@mui/material";
import { BringToFront, SendToBack, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignStartHorizontal, AlignStartVertical, Axis3D, Copy, ArrowDown, DiamondMinus, DiamondPlus, ArrowUp, FlipHorizontal2, FlipVertical2, RotateCwSquare, Trash } from "lucide-react";
const Common = ({ canvas, activeObject }) => {
    const { activeObjectPosition: position, setActiveObjectPosition, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const getActiveObject = (canvas) => {
        if (!canvas) return null;
        const active = canvas.getActiveObject();
        if (active) return active;
        const frame = canvas.getObjects().find((o) => o.canvasFrame);
        return frame || null;
    };
    const getPosition = (object) => {
        if (object && canvas) {
            const frame = canvas.getObjects().find((o) => o.canvasFrame);
            if (!frame) return;
            const frameBounds = frame.getBoundingRect(true, true);
            const objBounds = object.getBoundingRect(true, true);
            const pos = {
                left: (objBounds.left - frameBounds.left).toFixed(),
                top: (objBounds.top - frameBounds.top).toFixed(),
                width: objBounds.width.toFixed(),
                height: objBounds.height.toFixed(),
                angle: parseInt(object?.angle?.toFixed() || 0),
            };
            setActiveObjectPosition(pos);
        } else {
            setActiveObjectPosition(null);
        }
    };

    const changeAngle = (value) => {
        if (isNaN(value)) return;
        let normalized = ((value % 360) + 360) % 360;
        setActiveObjectPosition({ ...position, angle: normalized });
        const obj = getActiveObject(canvas);
        if (canvas && obj) {
            obj.set("angle", normalized);
            obj.setCoords();
            canvas.requestRenderAll();
        }
    };
    const alignObject = (direction) => {
        const obj = getActiveObject(canvas);
        if (!canvas || !obj) return;
        saveCanvasOldHistory()
        const frame = canvas.getObjects().find((o) => o.canvasFrame);
        if (!frame) return;
        const frameBounds = frame.getBoundingRect(true, true);
        const frameLeft = frameBounds.left;
        const frameTop = frameBounds.top;
        const frameWidth = frameBounds.width;
        const frameHeight = frameBounds.height;
        // Object bounds
        const bounds = obj.getBoundingRect(true, true);
        const objWidth = bounds.width;
        const objHeight = bounds.height;

        let newLeft = obj.left;
        let newTop = obj.top;

        switch (direction) {
            case "left":
                newLeft = frameLeft + (objWidth / 2);
                break;
            case "centerX":
                newLeft = frameLeft + frameWidth / 2 - objWidth / 2 + (obj.left - bounds.left);
                break;
            case "right":
                newLeft = frameLeft + frameWidth - objWidth / 2;
                break;
            case "top":
                newTop = frameTop + (objHeight / 2);
                break;
            case "centerY":
                newTop = frameTop + frameHeight / 2 - objHeight / 2 + (obj.top - bounds.top);
                break;
            case "bottom":
                newTop = frameTop + frameHeight - objHeight / 2;
                break;
            default:
                break;
        }
        obj.set({
            left: newLeft,
            top: newTop,
        });
        obj.setCoords();
        canvas.requestRenderAll();
        saveCanvasNewHistory()
        getPosition(obj);
    };
    const handleLayerAction = (canvas, action) => {
        if (!canvas) return;
        const obj = canvas.getActiveObject();
        if (!obj) return;
        switch (action) {
            case "bringToFront":
                canvas.bringToFront(obj);
                break;
            case "sendToBack":
                canvas.sendToBack(obj);
                break;
            case "bringForward":
                canvas.bringForward(obj);
                break;
            case "sendBackward":
                canvas.sendBackwards(obj);
                break;
            default:
                break;
        }
        const frame = canvas.getObjects().find(o => o.canvasFrame);
        if (frame) {
            canvas.sendToBack(frame);
        }
        canvas.requestRenderAll();
    };



    if (!activeObject.canvasFrame) {
        return (
            <>
                <div className='px_input_wrapper'>
                    <label>Alignment</label>
                    <div className='px_icon_btn_list'>
                        <Tooltip title="Align left" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("left")}>
                                <AlignStartVertical strokeWidth={2} />
                            </div>
                        </Tooltip>
                        <Tooltip title="Align vertical center" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("centerX")}>
                                <AlignCenterVertical strokeWidth={2} />
                            </div>
                        </Tooltip>
                        <Tooltip title="Align right" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("right")}>
                                <AlignEndVertical strokeWidth={2} />
                            </div>
                        </Tooltip>
                        <Tooltip title="Align top" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("top")}>
                                <AlignStartHorizontal strokeWidth={2} />
                            </div>
                        </Tooltip>
                        <Tooltip title="Align horizontal center" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("centerY")}>
                                <AlignCenterHorizontal strokeWidth={2} />
                            </div>
                        </Tooltip>
                        <Tooltip title="Align bottom" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => alignObject("bottom")}>
                                <AlignEndHorizontal strokeWidth={2} />
                            </div>
                        </Tooltip>
                    </div>
                </div>

                <div className='px_input_wrapper position'>
                    <label>Position & Rotation</label>
                    <div className='px_input_wrapper_list'>
                        <div className='px_input_wrapper with_icon'>
                            <div className='px_input_inner'>
                                <div className="px_input_icon">X</div>
                                <input id="pos-x" value={position ? position?.left : 0} type="text" className='px_input' readOnly />
                            </div>
                        </div>
                        <div className='px_input_wrapper with_icon'>
                            <div className='px_input_inner'>
                                <div className="px_input_icon">Y</div>
                                <input id="pos-y" value={position ? position?.top : 0} type="text" className='px_input' readOnly />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper_list'>
                        <div className='px_input_wrapper with_icon'>
                            <div className='px_input_inner'>
                                <div className="px_input_icon">W</div>
                                <input id="pos-w" value={position ? position?.width : 0} type="text" className='px_input' readOnly />
                            </div>
                        </div>
                        <div className='px_input_wrapper with_icon'>
                            <div className='px_input_inner'>
                                <div className="px_input_icon">H</div>
                                <input id="pos-h" value={position ? position?.height : 0} type="text" className='px_input' readOnly />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper_list'>
                        <div className='px_input_wrapper with_icon no_bg_color' style={{ marginBottom: 0 }}>
                            <div className='px_input_inner'>
                                <div className="px_input_icon"><Axis3D size={14} /></div>
                                <input id="pos-angle" value={position ? position?.angle : 0} type="number" className='px_input' onChange={(e) => {
                                    saveCanvasOldHistory();
                                    changeAngle(parseInt(e.target.value))
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                        </div>
                        <div className='px_input_wrapper' style={{ marginBottom: 0 }}>
                            <div className='px_icon_btn_list'>
                                <Tooltip title="Rotate 90° Right" placement='top' arrow disableInteractive>
                                    <div className={`px_icon_btn`} onClick={() => {
                                        saveCanvasOldHistory();
                                        let newAngle = canvas?.getActiveObject() && canvas?.getActiveObject()?.angle + 90;
                                        setActiveObjectPosition({ ...position, angle: newAngle });
                                        changeAngle(parseInt(newAngle));
                                        saveCanvasNewHistory()
                                    }}>
                                        <RotateCwSquare />
                                    </div>
                                </Tooltip>
                                <Tooltip title="Flip Horizontal" placement='top' arrow disableInteractive>
                                    <div className={`px_icon_btn ${activeObject?.flipX ? 'active' : ''}`} onClick={() => {
                                        if (!canvas) return;
                                        let activeObj = canvas?.getActiveObject();
                                        if (activeObj) {
                                            saveCanvasOldHistory();
                                            activeObj.set({
                                                flipX: !activeObj.flipX
                                            });
                                            activeObj.setCoords();
                                            canvas.requestRenderAll();
                                            saveCanvasNewHistory()
                                        }
                                    }}>
                                        <FlipHorizontal2 />
                                    </div>
                                </Tooltip>
                                <Tooltip title="Flip Vertical" placement='top' arrow disableInteractive>
                                    <div className={`px_icon_btn ${activeObject?.flipY ? 'active' : ''}`} onClick={() => {
                                        if (!canvas) return;
                                        let activeObj = canvas?.getActiveObject();
                                        if (activeObj) {
                                            saveCanvasOldHistory();
                                            activeObj.set({
                                                flipY: !activeObj.flipY
                                            });
                                            activeObj.setCoords();
                                            canvas.requestRenderAll();
                                            saveCanvasNewHistory()
                                        }
                                    }}>
                                        <FlipVertical2 />
                                    </div>
                                </Tooltip>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='px_input_wrapper common_actions'>

                    <div className='px_icon_btn_list'>
                        <Tooltip title="Bring to Front" placement="top" arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => handleLayerAction(canvas, "bringToFront")} >
                                {svg.app.bringForward}
                            </div>
                        </Tooltip>
                        <Tooltip title="Send to Back" placement="top" arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => handleLayerAction(canvas, "sendToBack")}   >
                                {svg.app.bringBackward}
                            </div>
                        </Tooltip>
                        <Tooltip title="Bring Forward" placement="top" arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => handleLayerAction(canvas, "bringForward")} >
                                {svg.app.oneStepUp}
                            </div>
                        </Tooltip>
                        <Tooltip title="Send Backward" placement="top" arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => handleLayerAction(canvas, "sendBackward")}      >
                                {svg.app.oneStepDown}
                            </div>
                        </Tooltip>
                        <Tooltip title="Duplicate (Ctrl + D)" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" onClick={() => duplicateObject(canvas)}>
                                <Copy />
                            </div>
                        </Tooltip>
                        <Tooltip title="Delete" placement='top' arrow disableInteractive>
                            <div className="px_icon_btn" style={{ color: '#F44336', borderColor: '#ff99a8' }} onClick={() => deleteObject(canvas)}>
                                <Trash />
                            </div>
                        </Tooltip>
                    </div>
                    {activeObject?.type == "activeSelection" ?
                        <Tooltip title="Ctrl + G" placement='top' arrow disableInteractive>
                            <button className="px_btn px_btn_outline px_btn_gray" style={{ height: 30 }} onClick={() => createGroup(canvas)}>
                                <DiamondPlus /> Group
                            </button>
                        </Tooltip> : null
                    }
                    {(activeObject?.type == "group" && activeObject?.isMask != true && !activeObject?.isPxSvg) ?
                        <Tooltip title="Ctrl + Shift + G" placement='top' arrow disableInteractive>
                            <button className="px_btn px_btn_outline px_btn_gray" style={{ height: 30 }} onClick={() => removeGroup(canvas)}>
                                <DiamondMinus /> Ungroup
                            </button>
                        </Tooltip> : null
                    }
                    {activeObject?.type == "group" && activeObject?.isMask ?
                        <Tooltip title="Ctrl + Shift + G" placement='top' arrow disableInteractive>
                            <button className="px_btn px_btn_outline px_btn_gray" style={{ height: 30 }} onClick={() => unMaskElement(canvas)}>
                                <DiamondMinus /> UnMask
                            </button>
                        </Tooltip> : null
                    }
                </div>

            </>
        );
    } else {
        return null;
    }
}

export default Common;