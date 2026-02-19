import { getColorFromObject } from "@/app/new_editor/helper";
import { useEditorStore } from "@/store/editorStore";
import { Slider, Switch } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import tinycolor from "tinycolor2";

const Shadow = ({ canvas, shadow }) => {
    const { activeObject, setActiveObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const { setActiveObjectStyleKeys, ...store } = useEditorStore();
    const { shadowStatus = false } = activeObject || {};
    const [color, setColor] = useState("rgba(0, 0, 0, 0.40)");
    const [blur, setBlur] = useState(5);
    const [offsetX, setOffsetX] = useState(1);
    const [offsetY, setOffsetY] = useState(4);
    const [affectStroke, setAffectStroke] = useState(false);
    const [nonScaling, setNonScaling] = useState(false);

    function getActiveObject() {
        if (!canvas) return [];
        const active = canvas.getActiveObject();
        if (!active) return [];
        if (active.type === "activeSelection" && active._objects) {
            return active._objects;
        }
        return [active];
    }
    function resetShadow() {
        setActiveObject((prev) => ({ ...prev, shadowStatus: false }));
        setColor("rgba(0, 0, 0, 0.40)");
        setBlur(5);
        setOffsetX(1);
        setOffsetY(4);
        setAffectStroke(false);
        setNonScaling(false);
    }

    function applyShadow(saveNew = false) {
        if (!canvas) return;
        saveCanvasOldHistory()
        const targets = getActiveObject();
        if (targets.length === 0) return;
        targets.forEach((obj) => {
            if (saveNew && shadowStatus) {
                obj.set("shadow", null);
                resetShadow();
            } else {
                const existing = obj.shadow || {};
                let c = color ?? existing.color ?? "rgba(0, 0, 0, 0.40)";
                obj.set(
                    "shadow",
                    new fabric.Shadow({
                        color: c,
                        blur: blur ?? existing.blur ?? 0,
                        offsetX: offsetX ?? existing.offsetX ?? 0,
                        offsetY: offsetY ?? existing.offsetY ?? 0,
                        affectStroke: affectStroke ?? existing.affectStroke ?? false,
                        // nonScaling is supported in Fabric v5+
                        nonScaling: nonScaling ?? existing.nonScaling ?? true,
                    })
                );
            }
            saveNew && setActiveObject((prev) => ({ ...prev, shadowStatus: !shadowStatus }));
            obj.setCoords();
        });
        canvas.requestRenderAll();
        setTimeout(() => {
            saveNew && saveCanvasNewHistory()
        }, 0);
    }

    function readFromObject() {
        if (!canvas) return;
        const active = canvas.getActiveObject();
        if (!active) {
            setActiveObject((prev) => ({ ...prev, shadowStatus: false }));
            return;
        }
        const s = active.shadow;
        if (!s) {
            setActiveObject((prev) => ({ ...prev, shadowStatus: false }));

            return;
        }
        setActiveObject((prev) => ({ ...prev, shadowStatus: true }));
        const { color: c, blur: b = 0, offsetX: ox = 0, offsetY: oy = 0 } = s;
        setBlur(Number(b) || 0);
        setOffsetX(Number(ox) || 0);
        setOffsetY(Number(oy) || 0);
        setAffectStroke(Boolean(s.affectStroke));
        setNonScaling(Boolean(s.nonScaling));
        let color = getColorFromObject(active, '#222222', 'shadow');
        setColor(color);
    }
    useEffect(() => {
        readFromObject()
    }, [])
    const isFirstRun = useRef(true);

    useEffect(() => {
        if (!canvas) return;
        if (!canvas.getActiveObject()) return;
        if (isFirstRun.current) {
            isFirstRun.current = false;
            return; // skip first automatic run
        }
        applyShadow();
    }, [color, blur, offsetX, offsetY, affectStroke, nonScaling]);
    return (
        <>
            <div className={`px_big_switch_wrapper ${shadowStatus ? 'active' : ''}`} onClick={() => {
                applyShadow(true);
            }} onBlur={() => { saveCanvasOldHistory() }} style={{ marginBottom: 20 }}>
                <label>Shadow</label>
                <Switch checked={shadowStatus} size="small" />
            </div>
            {shadowStatus ?
                <>
                    <div className='px_input_wrapper with_icon px_color_picker_input'>
                        <label>Shadow Color</label>
                        <div className='px_input_inner' onClick={() => {
                            store.updateColorPicker({
                                status: true,
                                prop_type: 'shadow',
                            });
                        }}>
                            <div className='px_input_icon'>
                                <div id="pxj_color_preview_shadow" className='color_preview' style={{ backgroundColor: shadow }}></div>
                            </div>
                            <input id="pxj_color_text_shadow" value={shadow} className='px_input' type="text" readOnly />
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>Shadow Opacity</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${(tinycolor(color).getAlpha() * 100).toFixed()}`} onChange={(e) => {
                                    if (e.target.value >= 0 && e.target.value <= 100) {
                                        let o = e.target.value / 100;
                                        let nColor = tinycolor(color).setAlpha(o).toRgbString();
                                        setColor(nColor);
                                        saveCanvasOldHistory
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={(tinycolor(color).getAlpha() * 100).toFixed()}
                                    min={0}
                                    max={100}
                                    onChange={(e) => {
                                        let o = e.target.value / 100;
                                        let nColor = tinycolor(color).setAlpha(o).toRgbString();
                                        setColor(nColor);
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>Shadow Blur</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${blur}`} onChange={(e) => {
                                    if (e.target.value >= 0 && e.target.value <= 100) {
                                        setBlur(e.target.value);
                                    }
                                }} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={blur}
                                    min={0}
                                    max={100}
                                    onChange={(e) => {
                                        saveCanvasOldHistory()
                                        setBlur(e.target.value)
                                    }}
                                // onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>Position-X</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${offsetX}`} onChange={(e) => {
                                    if (e.target.value >= -200 && e.target.value <= 200) {
                                        saveCanvasOldHistory()
                                        setOffsetX(e.target.value);
                                    }
                                }} onBlur={() => saveCanvasNewHistory()} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={offsetX}
                                    min={-200}
                                    max={200}
                                    onChange={(e) => {
                                        saveCanvasOldHistory()
                                        setOffsetX(e.target.value)
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='px_input_wrapper'>
                        <label>Position-Y</label>
                        <div className='px_slider_input_wrapper'>
                            <div className='px_si_input'>
                                <input type="text" value={`${offsetY}`} onChange={(e) => {
                                    if (e.target.value >= -200 && e.target.value <= 200) {
                                        setOffsetY(e.target.value);
                                    }
                                }} />
                            </div>
                            <div className='px_slider'>
                                <Slider
                                    step={1}
                                    value={offsetY}
                                    min={-200}
                                    max={200}
                                    onChange={(e) => {
                                        saveCanvasOldHistory()
                                        setOffsetY(e.target.value)
                                    }}
                                    onChangeCommitted={() => saveCanvasNewHistory()}
                                />
                            </div>
                        </div>
                    </div>
                </> : null
            }
        </>
    );
}
export default Shadow;
