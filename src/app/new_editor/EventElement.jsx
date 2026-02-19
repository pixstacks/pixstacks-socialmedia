import { useEffect, useRef, useState } from "react";
import { useFabric } from "./elements/canvas/FabricContext";

const EventElement = () => {

    const canvas = useFabric();
    const dbRef = useRef(null);

    useEffect(() => {
        handleFabricEvents(canvas);

        return () => {
            //window.removeEventListener("keydown", handleKey);
            //canvas.dispose();
        };
    }, [canvas]);

    const handleFabricEvents = async (canvas) => {
        if(canvas){
            canvas.on("object:added", (e) => {
                
            });

            canvas.on("object:removed", (e) => {

            });

            canvas.on("object:modified", (e) => {
                
            });
        }
    }

    return null;
   
}

export default EventElement;