import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import Cookies from "js-cookie";

const useStore = create(
  persist(
    (set, get) => ({
      // Global user & plan state
      userdata: {},

      // UI states
      selectedPosts: [],
      calendarDate: null,
      selectedPostsType: "",
      toast: {
        open: false,
        status: true,
        message: "",
      },

      // Editor variables
      selectCursor: false,
      drawData: {
        type: "pencil",
        size: 2,
        flow: 5,
        color: "#fffff",
        opacity: 100,
        status: "",
        bgColor: "linear-gradient(0deg,#FFFFFF ,#FFFFFF)",
      },
      editorData: [],
      filterCanvas: {},
      activetab: "pencil",
      editorObjloaded: false,
      activeElement: {
        id: "",
        element: "",
      },
      undoData: {
        status: false,
        currentPostion: 0,
        data: [],
      },
      updateElement: {
        status: false,
        action: "",
      },
      layerManagement: {
        status: false,
        start: "",
        end: "",
      },
      save: false,
      pageLoading: false,
      adCreation: {
        image: [],
        logo: [],
        videos: [],
        mediaType: "image",
      },

      websetting: null,

      // Global updater
      update: (key, data) => {
        set({ [key]: data });
      },

      // Language
      selectedLang: null,
      setSelectedLang: (lang) => {
        const currentLang = get().selectedLang;
        if (!currentLang || currentLang.code !== lang.code) {
          set({ selectedLang: lang });
        }
      },
    }),
    {
      name: "pixaScheduler", // localStorage key
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedLang: state.selectedLang,
        userdata: state.userdata,
        selectedPosts: state.selectedPosts,
        selectedPostsType: state.selectedPostsType,
        websetting: state.websetting,
      }),
    }
  )
);

export default useStore;
