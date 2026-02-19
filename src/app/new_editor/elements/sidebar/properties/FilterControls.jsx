import { useEffect, useState, useCallback } from 'react';
import { fabric } from 'fabric';
import { Slider } from '@mui/material';
import { useEditorStore } from '@/store/editorStore';
import { ArrowLeft } from 'lucide-react';

export default function FilterControls({ canvas }) {
    const { setActiveProperty } = useEditorStore((state) => state);
    const [filtersState, setFiltersState] = useState(Array(23).fill(false));
    const [activeFilters, setActiveFilters] = useState([]);
    const { activeObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    useEffect(() => {
        if (!activeObject || activeObject.type !== "image") return;
        setActiveFilters(activeObject.filters.map(d => d));
        const newState = Array(23).fill(false);
        activeObject.filters.forEach((f, i) => {
            if (f) newState[i] = true;
        });
        setFiltersState(newState);
    }, [activeObject]);


    const getActiveObject = () => canvas?.getActiveObject();
    const applyFilter = useCallback((index, filter) => {
        const obj = getActiveObject();
        if (!obj) return;
        if (!obj.filters) {
            obj.filters = [];
        }
        obj.filters[index] = filter;
        obj.applyFilters();
        setActiveFilters(obj.filters.map(d => d));
        canvas.renderAll();
    }, [activeObject, canvas]);
    const applyFilterValue = useCallback((index, prop, value) => {
        const obj = getActiveObject();;
        if (!obj || !obj.filters || !obj.filters[index]) return;
        obj.filters[index][prop] = value;
        obj.applyFilters();
        setActiveFilters(obj.filters.map(d => d));
        canvas.renderAll();
    }, [activeObject, canvas]);

    const toggleFilter = (index, isChecked, filter) => {
        setFiltersState(prev => {
            const newState = [...prev];
            newState[index] = isChecked;
            return newState;
        });
        applyFilter(index, isChecked ? filter : null);
    };


    const resetFilters = () => {
        const obj = getActiveObject();
        if (!obj) return;
        canvas.saveOldHistory()
        obj.filters = [];
        obj.applyFilters();
        setActiveFilters([]);
        canvas.renderAll();
        setFiltersState(Array(23).fill(false));
        canvas.saveNewHistory();
    };
    return (
        <div className="px_image_filter_wrapper">
            <div className='px_back' onClick={() => setActiveProperty('default')}>
                <ArrowLeft size={18} /> Fiters
            </div>
            <div className='px_input_wrapper'>
                {!activeObject && <p>Select an image to enable filters</p>}
                {activeObject && (
                    <>
                        <div className="px_image_filter_inner">
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Brightness</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[5] ? activeFilters[5].brightness : 0}
                                                min={-1}
                                                max={1}
                                                marks={[0]}
                                                onChange={(e) => {
                                                    if (!filtersState[5]) {
                                                        toggleFilter(5, true, new fabric.Image.filters.Brightness({ brightness: 0.1 }));
                                                    }
                                                    if (filtersState[5]) {
                                                        applyFilterValue(5, 'brightness', parseFloat(e.target.value));
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Contrast */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Contrast</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[6] ? activeFilters[6].contrast : 0}
                                                min={-1}
                                                max={1}
                                                onChange={(e) => {
                                                    if (!filtersState[6]) {
                                                        toggleFilter(6, true, new fabric.Image.filters.Contrast({ contrast: 0 }));
                                                    }
                                                    if (filtersState[6]) {
                                                        applyFilterValue(6, 'contrast', parseFloat(e.target.value))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Saturation */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Saturation</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[7] ? activeFilters[7].saturation : 0}
                                                min={-1}
                                                max={1}
                                                onChange={(e) => {

                                                    if (!filtersState[7]) {
                                                        toggleFilter(7, true, new fabric.Image.filters.Saturation({ saturation: 0 }))
                                                    }
                                                    if (filtersState[7]) {
                                                        applyFilterValue(7, 'saturation', parseFloat(e.target.value))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Vibrance */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Vibrance</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[8] ? activeFilters[8].vibrance : 0}
                                                min={-1}
                                                max={1}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[8]) {
                                                        toggleFilter(8, true, new fabric.Image.filters.Vibrance({ vibrance: 0 }))
                                                    }
                                                    if (filtersState[8]) {
                                                        applyFilterValue(8, 'vibrance', parseFloat(e.target.value))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Noise */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Noise</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={10}
                                                value={activeFilters[9] ? activeFilters[9].noise : 0}
                                                min={0}
                                                max={1000}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[9]) {
                                                        toggleFilter(9, true, new fabric.Image.filters.Noise({ noise: 100 }))
                                                    }
                                                    if (filtersState[9]) {
                                                        applyFilterValue(9, 'noise', parseInt(e.target.value, 10))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Pixelate */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Pixelate</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={1}
                                                value={activeFilters[11] ? activeFilters[11].blocksize : 0}
                                                min={2}
                                                max={20}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[11]) {
                                                        toggleFilter(11, true, new fabric.Image.filters.Pixelate({ blocksize: 4 }))
                                                    }
                                                    if (filtersState[11]) {
                                                        applyFilterValue(11, 'blocksize', parseInt(e.target.value, 10))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Blur */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Blur</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[12] ? activeFilters[12].blur : 0}
                                                min={0}
                                                max={1}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[12]) {
                                                        toggleFilter(12, true, new fabric.Image.filters.Blur({ blur: 0.1 }))
                                                    }
                                                    if (filtersState[12]) {
                                                        applyFilterValue(12, 'blur', parseFloat(e.target.value))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Gamma */}
                            <div className="px_image_filter_item">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Gamma</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[18] ? activeFilters[18].gamma[0] : 1}
                                                min={0.2}
                                                max={2.2}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[18]) {
                                                        toggleFilter(18, true, new fabric.Image.filters.Gamma({ gamma: [1, 1, 1] }))
                                                    }
                                                    if (filtersState[18]) {
                                                        const f = getActiveObject()?.filters[18];
                                                        if (f) applyFilterValue(18, 'gamma', [parseFloat(e.target.value), f.gamma[1], f.gamma[2]]);
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Hue Rotation */}
                            <div className="px_image_filter_item hue">
                                <div className='px_slider_input_wrapper no_text_input'>
                                    <div className='px_filter_slider'>
                                        <label htmlFor="">Hue</label>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                value={activeFilters[22] ? activeFilters[22].rotation : 0}
                                                min={-2}
                                                max={2}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    if (!filtersState[22]) {
                                                        toggleFilter(22, true, new fabric.Image.filters.HueRotation({ rotation: 0 }))
                                                    }
                                                    if (filtersState[22]) {
                                                        applyFilterValue(22, 'rotation', parseFloat(e.target.value))
                                                    }
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px_image_filter_inner col2">

                            {/* Grayscale */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[0]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(0, e.target.checked, new fabric.Image.filters.Grayscale())
                                    saveCanvasNewHistory()
                                }} id="filter_grayscale" />
                                <label htmlFor='filter_grayscale'>Grayscale</label>
                            </div>

                            {/* Invert */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[1]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(1, e.target.checked, new fabric.Image.filters.Invert())
                                    saveCanvasNewHistory()
                                }} id="filter_Invert" />
                                <label htmlFor='filter_Invert'>Invert</label>
                            </div>



                            {/* Sepia */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[3]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(3, e.target.checked, new fabric.Image.filters.Sepia())
                                    saveCanvasNewHistory()
                                }} id="filter_sepia" />
                                <label htmlFor='filter_sepia'>Sepia</label>
                            </div>

                            {/* Brownie */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[4]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(4, e.target.checked, new fabric.Image.filters.Brownie())
                                    saveCanvasNewHistory();
                                }} id="filter_brownie" />
                                <label htmlFor='filter_brownie'>Brownie</label>
                            </div>



                            {/* Vintage */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[10]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(10, e.target.checked, new fabric.Image.filters.Vintage())
                                    saveCanvasNewHistory();
                                }} id="filter_Vintage" />
                                <label htmlFor='filter_Vintage'>Vintage</label>
                            </div>



                            {/* Sharpen */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[13]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(13, e.target.checked, new fabric.Image.filters.Convolute({ matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0] }));
                                    saveCanvasNewHistory();
                                }} id="filter_Sharpen" />
                                <label htmlFor='filter_Sharpen'>Sharpen</label>
                            </div>

                            {/* Emboss */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[14]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(14, e.target.checked, new fabric.Image.filters.Convolute({ matrix: [1, 1, 1, 1, 0.7, -1, -1, -1, -1] }));
                                    saveCanvasNewHistory();
                                }} id="filter_Emboss" />
                                <label htmlFor='filter_Emboss'>Emboss</label>
                            </div>

                            {/* Technicolor */}
                            {/* <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[15]} onChange={(e) => toggleFilter(15, e.target.checked, new fabric.Image.filters.Technicolor())} id="filter_Technicolor" />
                                <label htmlFor='filter_Technicolor'>Technicolor</label>
                            </div> */}

                            {/* Polaroid */}
                            {/* <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[16]} onChange={(e) => toggleFilter(16, e.target.checked, new fabric.Image.filters.Polaroid())} id="filter_Polaroid" />
                                <label htmlFor='filter_Polaroid'>Polaroid</label>
                            </div> */}

                            {/* Kodachrome */}
                            {/* <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[19]} onChange={(e) => toggleFilter(19, e.target.checked, new fabric.Image.filters.Kodachrome())} id="filter_Kodachrome" />
                                <label htmlFor='filter_Kodachrome'>Kodachrome</label>
                            </div> */}

                            {/* Black & White */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[20]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(20, e.target.checked, new fabric.Image.filters.BlackWhite());
                                    saveCanvasNewHistory();
                                }} id="filter_BlackAndWhite" />
                                <label htmlFor='filter_BlackAndWhite'>Black & White</label>
                            </div>



                        </div>

                        <div className="px_image_filter_inner">
                            {/* Blend Color */}
                            <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[17]} onChange={(e) => {
                                    saveCanvasOldHistory();
                                    toggleFilter(17, e.target.checked, new fabric.Image.filters.BlendColor({ color: '#1E47EB', mode: 'add', alpha: 1 }));
                                    saveCanvasNewHistory();
                                }} id="filter_BlendColor" />
                                <label htmlFor='filter_BlendColor'>Blend Color</label>
                            </div>
                            {filtersState[17] && (
                                <div className="filter_bland_color_options">
                                    <select onChange={(e) => {
                                        saveCanvasOldHistory();
                                        applyFilterValue(17, 'mode', e.target.value);
                                        saveCanvasNewHistory();
                                    }}>
                                        <option value="add">Add</option>
                                        <option value="diff">Diff</option>
                                        <option value="subtract">Subtract</option>
                                        <option value="multiply">Multiply</option>
                                        <option value="screen">Screen</option>
                                        <option value="lighten">Lighten</option>
                                        <option value="darken">Darken</option>
                                        <option value="overlay">Overlay</option>
                                        <option value="exclusion">Exclusion</option>
                                        <option value="tint">Tint</option>
                                    </select>
                                    <input type="color" defaultValue="#1E47EB" onChange={(e) => {
                                        saveCanvasOldHistory();
                                        applyFilterValue(17, 'color', e.target.value)
                                    }} onBlur={() => canvas.saveNewHistory()} />
                                    <div className='px_slider_input_wrapper no_text_input'>
                                        <div className='px_slider'>
                                            <Slider
                                                step={0.01}
                                                defaultValue={1}
                                                min={0}
                                                max={1}
                                                onChange={(e) => {
                                                    saveCanvasOldHistory();
                                                    applyFilterValue(17, 'alpha', parseFloat(e.target.value))
                                                }}
                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                            {/* Blend Color */}

                            {/* Remove Color */}
                            {/* <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[2]} onChange={(e) => toggleFilter(2, e.target.checked, new fabric.Image.filters.RemoveColor({ distance: 0.02, color: '#00f900' }))} id="filter_remove_color" />
                                <label htmlFor='filter_remove_color'>Remove Color </label>
                                {filtersState[2] && (
                                    <div>
                                        <input type="color" defaultValue="#00f900" onChange={(e) => applyFilterValue(2, 'color', e.target.value)} />
                                        <div className='px_slider_input_wrapper no_text_input'>
                                            <div className='px_slider'>
                                                <Slider
                                                    step={0.01}
                                                    defaultValue={0.02}
                                                    min={0}
                                                    max={1}
                                                    onChange={(e) => {
                                                        debouncedApplyFilterValue(2, 'distance', parseFloat(e.target.value))
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div> */}
                            {/* Remove Color */}

                            {/* Blend Image */}
                            {/* <div className="px_image_filter_item">
                                <input type="checkbox" checked={filtersState[21]} onChange={(e) => {
                                    if (!e.target.checked) {
                                        toggleFilter(21, false, null);
                                        return;
                                    }
                                    const imgEl = new Image();
                                    imgEl.crossOrigin = "anonymous";
                                    imgEl.src = 'https://d2l9g2bq69wtip.cloudfront.net/users-data/68145ba01c643b18b90888cc/images/1757306194465.png';
                                    imgEl.onload = () => {
                                        const fImage = new fabric.Image(imgEl);
                                        toggleFilter(21, true, new fabric.Image.filters.BlendImage({ image: fImage, mode: 'multiply', alpha: 1 }));
                                    };
                                }} id="filter_BlendImage" />
                                <label htmlFor='filter_BlendImage'>Blend Image</label>
                            </div>
                            {filtersState[21] && (
                                <>
                                    <select onChange={(e) => applyFilterValue(21, 'mode', e.target.value)}>
                                        <option value="multiply">Multiply</option>
                                        <option value="mask">Mask</option>
                                    </select>
                                    <input type="range" min="0" max="1" step="0.01" defaultValue="1" onChange={(e) => debouncedApplyFilterValue(21, 'alpha', parseFloat(e.target.value))} />
                                </>
                            )} */}
                            {/* Blend Image */}



                        </div>

                        <button className="px_btn px_btn_block px_btn_outline" onClick={resetFilters} style={{ marginBottom: '10px' }}>Reset Filters</button>
                    </>
                )}
            </div>

        </div>
    );
}
