// Database Mockup menggunakan LocalStorage
function initStorage() {
    if (!localStorage.getItem("bw_folders")) localStorage.setItem("bw_folders", JSON.stringify({}));
    if (!localStorage.getItem("bw_zips")) localStorage.setItem("bw_zips", JSON.stringify({}));
}

function getFolders() { return JSON.parse(localStorage.getItem("bw_folders")); }
function saveFolders(data) { localStorage.setItem("bw_folders", JSON.stringify(data)); }
function getZips() { return JSON.parse(localStorage.getItem("bw_zips")); }
function saveZips(data) { localStorage.setItem("bw_zips", JSON.stringify(data)); }

// Generator Kode Acak Keamanan
function generateCode(length = 4) {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// BUAT FOLDER
function createFolder(name) {
    let folders = getFolders();
    if(folders[name]) return alert("Folder sudah ada!");
    folders[name] = [];
    saveFolders(folders);
    renderBeranda();
}

// TAMBAH FILE BARU
function addFileToFolder(folderName, fileName, ext, content) {
    let folders = getFolders();
    if(!folders[folderName]) return false;
    
    let fullFileName = `${fileName}.${ext}`;
    let fileExists = folders[folderName].some(f => f.name === fullFileName);
    if(fileExists) { alert("File dengan nama tersebut sudah ada!"); return false; }

    folders[folderName].push({ name: fullFileName, content: content });
    saveFolders(folders);
    return true;
}

// UPDATE/EDIT ISI FILE
function updateFileInFolder(folderName, fullFileName, newContent) {
    let folders = getFolders();
    if(!folders[folderName]) return false;

    let fileIndex = folders[folderName].findIndex(f => f.name === fullFileName);
    if(fileIndex === -1) return false;

    folders[folderName][fileIndex].content = newContent;
    saveFolders(folders);
    return true;
}

// HAPUS FOLDER/ZIP/FILE DENGAN KONFIRMASI HALUS + KODE ACAK
function confirmAction(message, callback) {
    let code = generateCode();
    let userCode = prompt(`${message}\n\nKetik kode keamanan berikut untuk konfirmasi: ${code}`);
    if(userCode === code) {
        callback();
    } else {
        alert("Kode salah! Tindakan dibatalkan.");
    }
}

// RENDER HALAMAN BERANDA
function renderBeranda() {
    const folderList = document.getElementById("folder-list");
    const zipList = document.getElementById("zip-list");
    if(!folderList) return;

    folderList.innerHTML = "";
    zipList.innerHTML = "";

    let folders = getFolders();
    let zips = getZips();

    Object.keys(folders).forEach(fName => {
        let card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
            <div class="item-left" onclick="viewFolder('${fName}')">
                <i class="fas fa-folder" style="color: #eccc68;"></i>
                <span>${fName}</span>
            </div>
            <button class="btn-trigger" onclick="showMenu(event, 'folder', '${fName}')"><i class="fas fa-ellipsis-v"></i></button>
        `;
        folderList.appendChild(card);
    });

    Object.keys(zips).forEach(zName => {
        let card = document.createElement("div");
        card.className = "item-card";
        card.style.borderLeftColor = "#ff4757";
        card.innerHTML = `
            <div class="item-left">
                <i class="fas fa-file-archive" style="color: #ff4757;"></i>
                <span>${zName}.zip</span>
            </div>
            <button class="btn-trigger" onclick="showMenu(event, 'zip', '${zName}')"><i class="fas fa-ellipsis-v"></i></button>
        `;
        zipList.appendChild(card);
    });
}

function viewFolder(name) {
    localStorage.setItem("current_folder_view", name);
    window.location.href = "folder.html";
}

// RENDER HALAMAN FILE (Isi teks panjang/kode disembunyikan total)
function renderFiles(folderName) {
    const fileList = document.getElementById("file-list");
    if(!fileList) return;
    fileList.innerHTML = "";

    let folders = getFolders();
    let files = folders[folderName] || [];

    if(files.length === 0) {
        fileList.innerHTML = "<p style='color: #666;'>Belum ada file di dalam folder ini.</p>";
        return;
    }

    files.forEach(file => {
        let card = document.createElement("div");
        card.className = "item-card";
        card.style.borderLeftColor = "#45f3ff";
        card.innerHTML = `
            <div class="item-left">
                <i class="fas fa-file-code" style="color: #45f3ff;"></i>
                <span>${file.name}</span>
            </div>
            <button class="btn-trigger" onclick="showMenu(event, 'file', '${file.name}')"><i class="fas fa-ellipsis-v"></i></button>
        `;
        fileList.appendChild(card);
    });
}

// TITIK 3 DROPDOWN MENU CONTEXT (Mendukung Folder, Zip, dan File)
function showMenu(e, type, name) {
    e.stopPropagation();
    const menu = document.getElementById("context-menu");
    menu.classList.remove("hidden");
    menu.style.top = `${e.clientY}px`;
    menu.style.left = `${e.clientX - 110}px`;

    if(type === 'folder') {
        menu.innerHTML = `
            <button onclick="renameFolder('${name}')"><i class="fas fa-edit"></i> Ganti Nama</button>
            <button onclick="deleteFolder('${name}')" style="color:var(--neon-red);"><i class="fas fa-trash"></i> Hapus</button>
        `;
    } else if(type === 'zip') {
        menu.innerHTML = `
            <button onclick="downloadZip('${name}')"><i class="fas fa-download"></i> Download</button>
            <button onclick="deleteZip('${name}')" style="color:var(--neon-red);"><i class="fas fa-trash"></i> Hapus</button>
        `;
    } else if(type === 'file') {
        menu.innerHTML = `
            <button onclick="editFile('${name}')"><i class="fas fa-code"></i> Edit Kode</button>
            <button onclick="deleteFile('${name}')" style="color:var(--neon-red);"><i class="fas fa-trash"></i> Hapus</button>
        `;
    }

    document.addEventListener("click", () => menu.classList.add("hidden"), {once: true});
}

// ACTION: MENU EDIT FILE
function editFile(fileName) {
    localStorage.setItem("edit_file_name", fileName);
    window.location.href = "tambah.html";
}

// ACTION: HAPUS FILE
function deleteFile(fileName) {
    const currentFolder = localStorage.getItem("current_folder_view");
    confirmAction(`Apakah Anda yakin ingin menghapus file "${fileName}"?`, () => {
        let folders = getFolders();
        folders[currentFolder] = folders[currentFolder].filter(f => f.name !== fileName);
        saveFolders(folders);
        renderFiles(currentFolder);
    });
}

// ACTION: GANTI NAMA FOLDER
function renameFolder(oldName) {
    let newName = prompt("Masukkan nama folder baru:", oldName);
    if(newName && newName.trim() !== oldName) {
        let folders = getFolders();
        folders[newName.trim()] = folders[oldName];
        delete folders[oldName];
        saveFolders(folders);
        renderBeranda();
    }
}

// ACTION: HAPUS FOLDER
function deleteFolder(name) {
    confirmAction(`Apakah Anda yakin ingin menghapus folder "${name}" beserta isinya?`, () => {
        let folders = getFolders();
        delete folders[name];
        saveFolders(folders);
        renderBeranda();
    });
}

// ACTION: HAPUS ZIP
function deleteZip(name) {
    confirmAction(`Apakah Anda yakin ingin menghapus file "${name}.zip"?`, () => {
        let zips = getZips();
        delete zips[name];
        saveZips(zips);
        renderBeranda();
    });
}

// ACTION: MANAJEMEN PEMBUATAN ZIP & PENGHAPUSAN OTOMATIS FOLDER SUMBER
function handleCreateZip(folderName) {
    let folders = getFolders();
    let files = folders[folderName] || [];

    if(files.length === 0) return alert("Folder kosong, tidak bisa membuat ZIP!");

    confirmAction(`Buat ZIP untuk folder "${folderName}"? (Folder asli otomatis terhapus)`, () => {
        let zip = new JSZip();
        files.forEach(file => {
            zip.file(file.name, file.content);
        });

        zip.generateAsync({type:"base64"}).then(function(base64) {
            let zips = getZips();
            zips[folderName] = base64;
            saveZips(zips);

            delete folders[folderName];
            saveFolders(folders);
            localStorage.removeItem("current_folder_view");
            
            alert(`ZIP "${folderName}.zip" sukses dibuat & Folder asal terhapus.`);
            window.location.href = "index.html";
        });
    });
}

// ACTION: DOWNLOAD FILE ZIP
function downloadZip(name) {
    let zips = getZips();
    let base64Data = zips[name];
    if(!base64Data) return alert("Data ZIP rusak atau tidak ditemukan!");

    let link = document.createElement("a");
    link.href = "data:application/zip;base64," + base64Data;
    link.download = `${name}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
