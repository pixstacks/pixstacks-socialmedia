import { useEffect } from 'react';
import styles from './Canvas.module.css';
import { useFabric } from './FabricContext';
import { loadJsonData } from '../../helper';
import { useEditorStore } from '@/store/editorStore';
const Canvas = (props) => {
    const store = useEditorStore((state) => state);
    let { canvasSize } = props;
    const canvas = useFabric();

    useEffect(() => {
        if (canvas && canvasSize) {
            loadJsonData({ canvas, store }, store.design?.imageData?.data, canvasSize);
        }
    }, [canvasSize, canvas]);
    return (
        <>
            <div className={styles.canvas_wrapper} id="canvasWrapper">
                <canvas id="canvas-id"></canvas>
                <div className="editor_loader loader blur_bg pxj_editor_loader">
                    <div className="spinner">
                        <div className="ball"></div>
                        <div className="ball"></div>
                        <div className="ball"></div>
                    </div>
                    <div className="editor_loader_text pxj_editor_loader_text">Loading...</div>
                </div>
            </div>
        </>
    );
}

export default Canvas;