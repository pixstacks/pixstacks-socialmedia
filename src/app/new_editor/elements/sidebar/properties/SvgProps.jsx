import { getActiveObjects, getColorFromObject } from "@/app/new_editor/helper";
import { useEditorStore } from "@/store/editorStore";
import { Slider } from "@mui/material";
import { useEffect, useState } from "react";

const SvgProps = ({ canvas }) => {
    const { updateColorPicker } = useEditorStore((state) => state);
    const { activeObject, setActiveObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const {
        radius,
        startAngle,
        endAngle,
        rx,
        ry
    } = activeObject || {}
    const updateObjectProps = (type, value) => {
        setActiveObject((prev) => ({ ...prev, [type]: value }));
        const objs = getActiveObjects(canvas);
        if (canvas && objs.length > 0) {
            objs.forEach((obj) => {
                obj.set({ [type]: value });
            });
            canvas.requestRenderAll();
        }
    };


    let [svgcolors, setsvgcolors] = useState({});
    let [currentcolor, setcolor] = useState("");
    let [svgFills, setSvgFills] = useState({});
    // console.log("svgFills", svgFills);
    // console.log("currentcolor", currentcolor);
    useEffect(() => {
        setSvgFills({});
        setsvgcolors({});
        setTimeout(() => {
            changecolor();
        }, 100);
    }, [activeObject.id]);
    const changecolor = async () => {
        let active = canvas.getActiveObject();
        let objects = active._objects;
        let ay = {};
        if (objects?.length) {
            for (let i = 0; i < objects.length; i++) {
                if (typeof objects[i].fill == "string") {
                    if (ay[objects[i].fill]) {
                        ay[objects[i].fill].push(objects[i]);
                    } else {
                        ay[objects[i].fill] = [objects[i]];
                    }
                }
                if (typeof objects[i].stroke == "string") {
                    if (ay[objects[i].stroke]) {
                        ay[objects[i].stroke].push(objects[i]);
                    } else {
                        ay[objects[i].stroke] = [objects[i]];
                    }
                }
                if (objects[i]?.fill?.colorStops) {
                    objects[i].fill.colorStops.map((data) => {
                        let a = data.color.split("(")[1].split(")")[0];
                        a = a.split(",");
                        let hex = rgbToHex(a[0], a[1], a[2]);
                        if (ay[hex]) {
                            ay[hex].push(objects[i]);
                        } else {
                            ay[hex] = [objects[i]];
                        }
                    });
                }
            }
        } else {
            if (active.fill) {
                ay[active.fill] = active.fill;
            }
            if (active.stroke) {
                ay[active.stroke] = active.stroke;
            }
        }
        delete ay[""];
        // console.log(ay)
        setSvgFills(ay);
    };
    return (
        <>
            {/* <div className="px_input_wrapper">
                <label>Color{activeObject?.type == "group" ? 's' : ''}</label>
                <div className="px_color_list">
                    {
                        activeObject?._objects ? activeObject?._objects.map((obj, index) =>
                            <div key={index} className="px_color_item">
                                <div className="px_color_item_inner" style={{
                                    background : getColorFromObject(obj, '#222222', 'fill')
                                }}></div>
                            </div>
                        )
                        :
                        <div className="px_color_item">
                            <div className="px_color_item_inner" style={{
                                background : getColorFromObject(activeObject, '#222222', 'fill')
                            }} onClick={() => {
                                updateColorPicker({
                                    status: true,
                                    prop_type: 'fill',
                                });
                            }}></div>
                        </div>
                    }
                </div>
            </div> */}
            {/* {!activeObject?._objects ? */}
            <>
                <div className="px_input_wrapper_list px_svg_color_show">
                    {
                        Object.entries(svgFills).map(([originalColor, objects], index) => {
                            const currentColor = svgcolors[originalColor] || originalColor;
                            let hexColor;
                            if (currentColor.startsWith('#')) {
                                hexColor = currentColor;
                            } else if (currentColor.startsWith('rgb')) {
                                const [r, g, b] = currentColor
                                    .replace(/[^\d,]/g, '')
                                    .split(',')
                                    .map(Number);
                                hexColor = `#${rgbHex(r, g, b)}`;
                            } else {
                                hexColor = '#000000'; // fallback
                            }
                            // console.log("currentColor", originalColor);
                            return (
                                <div className='px_input_wrapper'>
                                    <div className='px_input_wrapper with_icon px_color_picker_input'>
                                        <label>Color</label>
                                        <div className='px_input_inner' onClick={() => {
                                            updateColorPicker({
                                                status: true,
                                                prop_type: 'fill',
                                            });
                                        }}>
                                            <div className='px_input_icon'>
                                                <div id="pxj_color_preview_fill" style={{ background: hexColor }} className='color_preview'></div>
                                            </div>
                                            <input id="pxj_color_text_fill" value={currentColor} className='px_input' type="text" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    }
                </div>
            </>
            {activeObject?.type == 'circle' ?
                <>
                    <div className='px_input_wrapper'>
                        <label>Radius</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${radius}`} onChange={(e) => {
                                    if (e.target.value >= 1 && e.target.value <= 500) {
                                        saveCanvasOldHistory()
                                        updateObjectProps('radius', e.target.value);
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={radius}
                                    min={1}
                                    max={500}
                                    onChange={(e) => {
                                        if (e.target.value >= 1 && e.target.value <= 500) {
                                            saveCanvasOldHistory()
                                            updateObjectProps('radius', e.target.value);
                                        }
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>Start Angle</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${startAngle}`} onChange={(e) => {
                                    if (e.target.value >= 1 && e.target.value <= 360) {
                                        saveCanvasOldHistory()
                                        updateObjectProps('startAngle', e.target.value);
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={startAngle}
                                    min={1}
                                    max={360}
                                    onChange={(e) => {
                                        if (e.target.value >= 1 && e.target.value <= 360) {
                                            saveCanvasOldHistory()
                                            updateObjectProps('startAngle', e.target.value);
                                        }
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>End Angle</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${endAngle}`} onChange={(e) => {
                                    if (e.target.value >= 0 && e.target.value <= 360) {
                                        saveCanvasOldHistory()
                                        updateObjectProps('endAngle', e.target.value);
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={endAngle}
                                    min={0}
                                    max={360}
                                    onChange={(e) => {
                                        if (e.target.value >= 0 && e.target.value <= 360) {
                                            saveCanvasOldHistory()
                                            updateObjectProps('endAngle', e.target.value);
                                        }
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                </> : null
            }

            {activeObject?.type == 'rect' ?
                <>
                    <div className='px_input_wrapper'>
                        <label>Corner Radius</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${rx || 0}`} onChange={(e) => {
                                    if (e.target.value >= 0 && (e.target.value <= (activeObject?.width / 2 || 100))) {
                                        saveCanvasOldHistory()
                                        updateObjectProps('rx', e.target.value);
                                        updateObjectProps('ry', e.target.value);
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={rx || 0}
                                    min={0}
                                    max={(activeObject?.width / 2 || 100)}
                                    onChange={(e) => {
                                        if (e.target.value >= 0 && (e.target.value <= (activeObject?.width / 2 || 100))) {
                                            saveCanvasOldHistory()
                                            updateObjectProps('rx', e.target.value);
                                            updateObjectProps('ry', e.target.value);
                                        }
                                    }}
                                    onChangeCommitted={() => {
                                        saveCanvasNewHistory()
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </> : null
            }

        </>
    );
}

export default SvgProps;