let db;
function initEditorDB(editorId) {
  if (!db) db = {};

  if (!db[editorId]) {
    db[editorId] = {
      editorId,
      undo: [],
      redo: [],
      lastUpdated: new Date().toISOString(),
      status: "initialized",
    };
  }

  return Promise.resolve(db);
}

function cleanupOldEditors() {
  return new Promise((resolve) => {
    if (!db) return resolve();

    const now = Date.now();
    Object.keys(db).forEach((key) => {
      const editor = db[key];
      const diff = now - new Date(editor.lastUpdated).getTime();
      if (diff > 3600000) {
        delete db[key];
      }
    });

    resolve();
  });
}


async function initEditorSession(editorId) {
  await initEditorDB(editorId);
  await cleanupOldEditors();
}

const editorIndexDB = {
  addAction: async (action) => {
    const editorId = window.ImageEditor.editorId;
    if (!db) await initEditorDB(editorId);

    const editorData = db[editorId];
    if (!editorData) return;

    editorData.undo.push(action);
    editorData.redo = [];
    editorData.lastUpdated = new Date().toISOString();
  },

  undo: async () => {
    const editorId = window.ImageEditor.editorId;
    if (!db) await initEditorDB(editorId);

    const editorData = db[editorId];
    if (!editorData || editorData.undo.length === 0) {
      return { action: null, remainingUndo: 0 };
    }

    const lastAction = editorData.undo.pop();
    editorData.redo.push(structuredClone(lastAction));
    editorData.lastUpdated = new Date().toISOString();

    return {
      action: lastAction,
      remainingUndo: editorData.undo.length,
    };
  },

  redo: async () => {
    const editorId = window.ImageEditor.editorId;
    if (!db) await initEditorDB(editorId);

    const editorData = db[editorId];
    if (!editorData || editorData.redo.length === 0) {
      return { action: null, remainingRedo: 0 };
    }

    const redoAction = editorData.redo.pop();
    editorData.undo.push(structuredClone(redoAction));
    editorData.lastUpdated = new Date().toISOString();

    return {
      action: redoAction,
      remainingRedo: editorData.redo.length,
    };
  },

  getEditorState: async (editorId) => {
    if (!db) await initEditorDB(editorId);
    return db[editorId] || null;
  },
};

export { initEditorSession, editorIndexDB };
