// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.

let pyodideInstance = null;
let pyodideLoading = false;
let pyodideReadyCallbacks = [];

export async function loadPyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (pyodideLoading) {
    return new Promise((resolve) => {
      pyodideReadyCallbacks.push(resolve);
    });
  }

  pyodideLoading = true;
  try {
    const { loadPyodide: loadPyodideCore } = await import("pyodide");
    pyodideInstance = await loadPyodideCore({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
      stdin: () => "",
      stdout: (text) => { console.log("[Pyodide stdout]", text); },
      stderr: (text) => { console.error("[Pyodide stderr]", text); },
    });
    
    await pyodideInstance.loadPackage(["micropip"]);
    const micropip = pyodideInstance.pyimport("micropip");
    await micropip.install("numpy");
    await micropip.install("pandas");
    
    pyodideReadyCallbacks.forEach(cb => cb(pyodideInstance));
    pyodideReadyCallbacks = [];
    return pyodideInstance;
  } catch (e) {
    console.error("Failed to load Pyodide:", e);
    pyodideInstance = null;
    pyodideLoading = false;
    throw e;
  }
}

export function isPyodideReady() {
  return pyodideInstance !== null;
}

export async function runPythonCode(code, packages = []) {
  if (!pyodideInstance) {
    await loadPyodide();
  }
  
  if (packages.length > 0) {
    const micropip = pyodideInstance.pyimport("micropip");
    for (const pkg of packages) {
      try {
        await micropip.install(pkg);
      } catch (e) {
        console.warn(`Failed to install package ${pkg}:`, e);
      }
    }
  }
  
  try {
    const result = await pyodideInstance.runPythonAsync(code);
    return { success: true, result };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function resetPyodide() {
  pyodideInstance = null;
  pyodideLoading = false;
  pyodideReadyCallbacks = [];
}

export async function ensurePyodide() {
  if (!pyodideInstance) {
    return loadPyodide();
  }
  return pyodideInstance;
}