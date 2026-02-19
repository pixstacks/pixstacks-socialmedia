'use client'

import { Tooltip } from '@mui/material';
import styles from './Toolbar.module.css';
import { useEffect, useState } from 'react';
import { useFabric } from '../canvas/FabricContext';
import { useEditorStore } from '@/store/editorStore';
import { useHotkeys } from 'react-hotkeys-hook';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { changeZoom, copyObject, fitCanvas } from '../../helper';

const Zoom = () => {
    const canvas = useFabric();
    const store = useEditorStore((state) => state);
    
    const [canvasZoom, setCanvasZoom] = useState(1);
    let minZoom = 10;
    let maxZoom = 1000;

    useEffect(() => {
        if(store.zoom){
            setCanvasZoom(store.zoom.level);
        }
    }, [store.zoom]);

    useEffect(() => {
        if (canvas) {
            if (parseFloat(canvasZoom * 100).toFixed() >= 10) {
                setCanvasZoom(canvasZoom);
            }
        }
    }, [canvasZoom]);

    useHotkeys('ctrl + =', () => {
        changeZoom(canvas, store, canvasZoom + 0.1);
    }, { preventDefault: true, useKey: true });
    useHotkeys('ctrl + -', () => {
        changeZoom(canvas, store, canvasZoom - 0.1);
    }, { preventDefault: true, useKey: true});
    useHotkeys('ctrl + 1', () => {
        changeZoom(canvas, store, 1);
    }, { preventDefault: true });
    useHotkeys('ctrl + 2', () => {
        changeZoom(canvas, store, 2);
    }, { preventDefault: true });

    useHotkeys('alt + ctrl + 0', () => {
        if(canvas){
            fitCanvas(canvas, store);
        }
    }, { preventDefault: true });
    
    useHotkeys('ctrl + 0', () => {
        changeZoom(canvas, store, 1);
    }, { preventDefault: true });

    const setAllObjectCoords = () => {
        canvas && canvas.forEachObject(function(object){
            object.setCoords();
        });
    }

    // Fit canvas on window resize
    useEffect(() => {
        function handleResize(e) {
            if(canvas){
                fitCanvas(canvas, store);
            }
        }
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [canvas]);

    useEffect(() => {
        if(canvas){
            let newZoom = canvas.getZoom();
            
            setCanvasZoom(newZoom);
            canvas.on('mouse:wheel', function (options) {
                var e = options.e;
                /* move canvas up/down on scroll start */
                let vpt = copyObject(canvas.calcOffset().viewportTransform);
                let zoom = 1;
                if (!e.shiftKey) {
                    if (!e.ctrlKey) {
                        vpt[5] -= e.deltaY / 3;
                        canvas.viewportTransform = vpt;
                        zoom = canvas.getZoom();
                        setAllObjectCoords();
                        canvas.requestRenderAll();
                    }
                } else {
                    if (!e.ctrlKey) {
                        vpt[4] -= e.deltaY / 3;
                        canvas.viewportTransform = vpt;
                        zoom = canvas.getZoom();
                        setAllObjectCoords();
                        canvas.requestRenderAll();
                    }
                }
                /* move canvas up/down on scroll end */
                if (e.ctrlKey) {
                    var delta = options.e.deltaY;
                    zoom = canvas.getZoom();
                    zoom *= 0.997 ** delta;
                    if (zoom > 400) zoom = 400;
                    if (zoom < 0.1) zoom = 0.1;
                    let zm = parseFloat(zoom * 100).toFixed();
                    if (zm >= minZoom && zm <= maxZoom) {
                        canvas.zoomToPoint({ x: options.e.offsetX, y: options.e.offsetY }, zoom);
                        vpt = canvas.calcOffset().viewportTransform;
                        store.updateZoom({
                            level : zoom,
                            vpt : vpt
                        });
                    }
                    e.preventDefault();
                    e.stopPropagation();
                }
            });
        }
    }, [canvas]);

    return (
        <>
            <div className={styles.zoom_control}>
                <Tooltip title="Zoom Out" placement='top' arrow disableInteractive>
                    <div className={`${styles.zoom_btn} ${styles.zoom_out}`} onClick={() => {
                        changeZoom(canvas, store, canvasZoom - 0.1);
                    }}><ZoomOut size={18} /></div>
                </Tooltip>
                <Tooltip title="Fit Canvas (Ctrl + Alt + 0)" placement='top' arrow disableInteractive>
                    <div className={`${styles.zoom_btn} ${styles.zoom_text}`} onClick={() => {
                        fitCanvas(canvas, store);
                    }}>{parseFloat(canvasZoom * 100).toFixed()}%</div>
                </Tooltip>
                <Tooltip title="Zoom In" placement='top' arrow disableInteractive>
                    <div className={`${styles.zoom_btn} ${styles.zoom_in}`} onClick={() => {
                        changeZoom(canvas, store, canvasZoom + 0.1);
                    }}><ZoomIn size={18} /></div>
                </Tooltip>
            </div>
        </>
    );
}

export default Zoom;