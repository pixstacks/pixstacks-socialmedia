import { create } from 'zustand';
// import { persist, createJSONStorage, devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

let editorStore = (set, get) => ({
    zoom: {
        level: 1,
        vpt: [1, 0, 0, 1, 0, 0]
    },
    updateZoom: async (data) => {
        set((state) => {
            state.zoom = {
                ...state.zoom,
                ...data
            };
        });
        return Promise.resolve();
    },

    activeTool: "pencil",
    setActiveTool: async (tool) => {
        set({ activeTool: tool });
        return Promise.resolve();
    },

    activeProperty: "default",
    setActiveProperty: async (value) => {
        set({ activeProperty: value });
        return Promise.resolve();
    },

    colorPicker: { status: false, prop_type: 'fill' },
    updateColorPicker: async (data) => {
        set((state) => {
            state.colorPicker = {
                ...state.colorPicker,
                ...data
            };
        });
        return Promise.resolve();
    },

    sidebarOpen: false,
    setSidebarOpen: async (open) => {
        set({ sidebarOpen: open });
        return Promise.resolve();
    },

    design: {},
    setDesign: async (data) => {
        set((state) => {
            state.design = data;
        });
        return Promise.resolve();
    },
    setDesignKey: async (key, value) => {
        // console.log(`Updating design.${key} =`, value);
        set((state) => {
            state.design = {
                ...state.design,
                [key]: value
            };
        });
        return Promise.resolve();
    },
    editorFonts: [],
    setEditorFonts: async (fonts) => {
        set({ editorFonts: fonts });
        return Promise.resolve();
    },


});
editorStore = immer(editorStore);


export const useEditorStore = create(editorStore);
