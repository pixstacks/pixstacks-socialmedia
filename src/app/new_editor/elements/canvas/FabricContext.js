import React, { createContext, useContext, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import { toolbarPossition } from '../../helper';

const FabricContext = createContext();

export const useFabric = () => {
	let fabricInstance = useContext(FabricContext);
	if (fabricInstance) {
		return fabricInstance;
	}
};

export const FabricProvider = ({ children }) => {
	//const store = useEditorStore((state) => state);
	const [fabricInstance, setFabricInstance] = useState(null);
	let size = useWindowSize();

	useEffect(() => {
		if (fabricInstance) {
			fabricInstance.on('mouse:wheel', function (options) {
				let nZoom = fabricInstance.getZoom() || 1;
			});
		}
	}, [fabricInstance]);

	useEffect(() => {
		let w = document.getElementById('canvasWrapper') ? document.getElementById('canvasWrapper').offsetWidth : 0;
		let h = document.getElementById('canvasWrapper') ? document.getElementById('canvasWrapper').offsetHeight : 0;
		const canvas = new fabric.Canvas('canvas-id', {
			width: w,
			height: h,
			imageSmoothingEnabled: true,
			backgroundColor: '#F4F6FA',
		});

		// canvas.historyInit();

		canvas.disableStyleCopyPaste = true
		canvas.preserveObjectStacking = true;
		canvas.customProps = {};
		fabric.Object.prototype.disableStyleCopyPaste = true;
		fabric.Textbox.prototype.insertNewStyleBlock = function () { }
		fabric.Object.prototype.transparentCorners = false;
		fabric.Object.prototype.cornerSize = 10;
		fabric.Object.prototype.cornerColor = '#FFFFFF';
		fabric.Object.prototype.cornerStyle = 'circle';
		fabric.Object.prototype.cornerStrokeColor = '#3B5CFF';

		fabric.Object.prototype.borderDashArray = [6, 6],
			fabric.Object.prototype.borderScaleFactor = 2,

			fabric.Object.prototype.objectCaching = true;
		fabric.Object.prototype.originX = 'center';
		fabric.Object.prototype.originY = 'center';
		fabric.textureSize = 7000;
		// Disable skewing for all objects
		/* fabric.Object.prototype.lockSkewingX = true;
		fabric.Object.prototype.lockSkewingY = true; */

		// Change rotate control position to bottom
		/* fabric.Object.prototype.controls.mtr.x = 0;
		fabric.Object.prototype.controls.mtr.y = 0.5;
		fabric.Object.prototype.controls.mtr.offsetY = 40; */

		/* fabric.Object.prototype.toObject = (function (toObject) {
			return function (propertiesToInclude) {
				const obj = toObject.call(this, propertiesToInclude);
				obj.scaleX = this.scaleX;
				obj.scaleY = this.scaleY;
				return obj;
			};
		})(fabric.Object.prototype.toObject); */


		// remove default rotation control
		//delete fabric.Object.prototype.controls.mtr;
		//delete fabric.Textbox.prototype.controls.mtr;

		// Preload icons so they’re ready when drawn

		/*function renderIcon() {
			const rotateImg = new Image();
			rotateImg.src = `data:image/svg+xml,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20x%3D%220.5%22%20y%3D%220.5%22%20width%3D%2223%22%20height%3D%2223%22%20rx%3D%2211.5%22%20fill%3D%22white%22%20stroke%3D%22%233593FF%22%2F%3E%3Cg%20clip-path%3D%22url(%23clip0_102_12)%22%3E%3Cpath%20d%3D%22M12%207.1C12.8834%207.09983%2013.7499%207.34195%2014.5053%207.8H14.1C13.9144%207.8%2013.7363%207.87375%2013.605%208.00502C13.4738%208.1363%2013.4%208.31435%2013.4%208.5C13.4%208.68565%2013.4738%208.8637%2013.605%208.99497C13.7363%209.12625%2013.9144%209.2%2014.1%209.2H16.2C16.3857%209.2%2016.5637%209.12625%2016.695%208.99497C16.8263%208.8637%2016.9%208.68565%2016.9%208.5V6.4C16.9%206.21435%2016.8263%206.0363%2016.695%205.90502C16.5637%205.77375%2016.3857%205.7%2016.2%205.7C16.0144%205.7%2015.8363%205.77375%2015.705%205.90502C15.5738%206.0363%2015.5%206.21435%2015.5%206.4V6.7619C14.5514%206.1281%2013.4486%205.76378%2012.3091%205.7078C11.1697%205.65183%2010.0364%205.90631%209.03026%206.44409C8.02414%206.98186%207.18292%207.78274%206.59639%208.76125C6.00987%209.73976%205.70005%2010.8592%205.70001%2012C5.70001%2012.1856%205.77376%2012.3637%205.90504%2012.495C6.03631%2012.6262%206.21436%2012.7%206.40001%2012.7C6.58566%2012.7%206.76371%2012.6262%206.89499%2012.495C7.02626%2012.3637%207.10001%2012.1856%207.10001%2012C7.10149%2010.7009%207.61822%209.45542%208.53683%208.53681C9.45543%207.6182%2010.7009%207.10148%2012%207.1ZM17.6%2011.3C17.4144%2011.3%2017.2363%2011.3737%2017.105%2011.505C16.9738%2011.6363%2016.9%2011.8143%2016.9%2012C16.8985%2013.2991%2016.3818%2014.5446%2015.4632%2015.4632C14.5446%2016.3818%2013.2991%2016.8985%2012%2016.9C11.1166%2016.9002%2010.2501%2016.658%209.49471%2016.2H9.90001C10.0857%2016.2%2010.2637%2016.1262%2010.395%2015.995C10.5263%2015.8637%2010.6%2015.6856%2010.6%2015.5C10.6%2015.3143%2010.5263%2015.1363%2010.395%2015.005C10.2637%2014.8737%2010.0857%2014.8%209.90001%2014.8H7.80001C7.61436%2014.8%207.43631%2014.8737%207.30504%2015.005C7.17376%2015.1363%207.10001%2015.3143%207.10001%2015.5V17.6C7.10001%2017.7856%207.17376%2017.9637%207.30504%2018.095C7.43631%2018.2262%207.61436%2018.3%207.80001%2018.3C7.98566%2018.3%208.16371%2018.2262%208.29499%2018.095C8.42626%2017.9637%208.50001%2017.7856%208.50001%2017.6V17.2381C9.44859%2017.8719%2010.5515%2018.2362%2011.6909%2018.2922C12.8304%2018.3482%2013.9636%2018.0937%2014.9698%2017.5559C15.9759%2017.0181%2016.8171%2016.2173%2017.4036%2015.2387C17.9902%2014.2602%2018.3%2013.1408%2018.3%2012C18.3%2011.8143%2018.2263%2011.6363%2018.095%2011.505C17.9637%2011.3737%2017.7857%2011.3%2017.6%2011.3Z%22%20fill%3D%22%233593FF%22%2F%3E%3C%2Fg%3E%3Cdefs%3E%3CclipPath%20id%3D%22clip0_102_12%22%3E%3Crect%20width%3D%2214%22%20height%3D%2214%22%20fill%3D%22white%22%20transform%3D%22translate(5%205)%22%2F%3E%3C%2FclipPath%3E%3C%2Fdefs%3E%3C%2Fsvg%3E`;
			return function (ctx, left, top) {
				const size = 24;
				if (icon.complete) {
					ctx.save();
					ctx.translate(left, top);
					ctx.drawImage(icon, -size / 2, -size / 2, size, size);
					ctx.restore();
				}
			};
		}

		// Rotate button
		let rotateControl = new fabric.Control({
			x: 0,
			y: 0.52,
			offsetY: 20 + (canvas.getZoom() || 1),
			cursorStyle: "crosshair",
			actionHandler: fabric.controlsUtils.rotationWithSnapping,
			render: renderIcon,
			cornerSize: 24,
		});*/
		//fabric.Object.prototype.controls.rotateControl = rotateControl;
		//fabric.Textbox.prototype.controls.rotateControl = rotateControl;
		//canvas.renderAll();

		// Selection styles
		/*fabric.Object.prototype.borderColor = "blue";
		fabric.Object.prototype.borderDashArray = [5, 5];
		fabric.Object.prototype.transparentCorners = false;
		fabric.Object.prototype.cornerStrokeColor = "blue";

		// Circle renderer for corners
		const renderCircle = fabric.Control.renderCircleControl;

		// Rect renderer for sides
		const renderRect = fabric.Control.renderSquareControl;

		// Apply to all objects globally
		fabric.Object.prototype.controls = {
			// Circles on corners
			tl: new fabric.Control({ x: -0.5, y: -0.5, render: renderCircle }),
			tr: new fabric.Control({ x: 0.5, y: -0.5, render: renderCircle }),
			bl: new fabric.Control({ x: -0.5, y: 0.5, render: renderCircle }),
			br: new fabric.Control({ x: 0.5, y: 0.5, render: renderCircle }),

			// Rectangles on sides
			mt: new fabric.Control({ x: 0, y: -0.5, render: renderRect }),
			mb: new fabric.Control({ x: 0, y: 0.5, render: renderRect }),
			ml: new fabric.Control({ x: -0.5, y: 0, render: renderRect }),
			mr: new fabric.Control({ x: 0.5, y: 0, render: renderRect })
		};*/


		setFabricInstance(canvas);

	}, []);

	// Resize fabricjs Canvas on window resize
	useEffect(() => {
		if (fabricInstance) {
			fabricInstance.setDimensions({
				width: size.width,
				height: size.height
			});
		}
	}, [size, fabricInstance]);

	return (
		<FabricContext.Provider value={fabricInstance}>
			{children}
		</FabricContext.Provider>
	);
};



function useWindowSize() {
	const [windowSize, setWindowSize] = useState({
		width: undefined,
		height: undefined,
	});
	useEffect(() => {
		function handleResize(e) {
			setWindowSize({
				width: document.getElementById('canvasWrapper') ? document.getElementById('canvasWrapper').offsetWidth : 0,
				height: document.getElementById('canvasWrapper') ? document.getElementById('canvasWrapper').offsetHeight : 0,
			});
			toolbarPossition();
		}
		window.addEventListener("resize", handleResize);
		handleResize();
		return () => window.removeEventListener("resize", handleResize);
	}, []);
	if (windowSize.width && windowSize.height) {
		return windowSize;
	}
}