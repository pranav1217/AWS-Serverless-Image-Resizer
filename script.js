// NOTE:
// This is a complete script for the Serverless Image Resizer project.
// Replace bucket name and region if needed.
const bucket = "image-resizerbucket";
const region = "ap-south-1";

let selectedFile = null;
let currentQuality = "medium";

const $ = (id) => document.getElementById(id);

const fileInput = $("file");
const chooseBtn = $("chooseBtn");
const uploadBtn = $("uploadBtn");
const dropArea = $("dropArea");
const loader = $("loader");
const statusEl = $("status");
const qualitySelect = $("qualitySelect");

// Event Listeners
chooseBtn.addEventListener("click", () => fileInput.click());
uploadBtn.addEventListener("click", uploadImage);

qualitySelect.addEventListener("change", (e) => {
    currentQuality = e.target.value;
});

fileInput.addEventListener("change", () => {
    if (fileInput.files.length) {
        selectedFile = fileInput.files[0];
        previewOriginal();
        resetResizedPanel();
    }
});

dropArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropArea.classList.add("active");
});

dropArea.addEventListener("dragleave", () => dropArea.classList.remove("active"));

dropArea.addEventListener("drop", (e) => {
    e.preventDefault();
    dropArea.classList.remove("active");
    if (e.dataTransfer.files.length) {
        selectedFile = e.dataTransfer.files[0];
        const dt = new DataTransfer();
        dt.items.add(selectedFile);
        fileInput.files = dt.files;
        previewOriginal();
        resetResizedPanel();
    }
});

// Helper Functions
function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / 1048576).toFixed(2) + " MB";
}

function getFileExtension(filename) {
    return filename.split('.').pop();
}

function getBaseName(filename) {
    const parts = filename.split('.');
    parts.pop();
    return parts.join('.');
}

function resetResizedPanel() {
    $("resized").style.display = "none";
    $("resized").src = "";
    $("resizedName").textContent = "-";
    $("resizedSize").textContent = "-";
    $("resizedDimension").textContent = "-";
    $("compression").textContent = "-";
    $("downloadBtn").style.display = "none";
    statusEl.textContent = "";
    loader.style.display = "none";
}

function previewOriginal() {
    if (!selectedFile) return;

    const url = URL.createObjectURL(selectedFile);
    const originalImg = $("original");
    originalImg.style.display = "block";
    originalImg.src = url;
    $("originalName").textContent = selectedFile.name;
    $("originalSize").textContent = formatSize(selectedFile.size);

    const img = new Image();
    img.onload = function() {
        $("originalDimension").textContent = `${this.width} × ${this.height}`;
    };
    img.src = url;
}

// Upload Function
async function uploadImage() {

    if (!selectedFile) {

        alert("Please choose an image first.");

        return;

    }

    const quality = qualitySelect.value;

    // Prevent very large uploads
    if (selectedFile.size > 20 * 1024 * 1024) {

        alert("Maximum supported file size is 20 MB.");

        return;

    }

    loader.style.display = "block";

    statusEl.textContent = "Uploading image...";

    // Upload into quality folder
    const uploadKey = `uploads/${quality}/${selectedFile.name}`;
    const uploadUrl =
    `https://${bucket}.s3.${region}.amazonaws.com/${uploadKey}`;

    try {

        const response = await fetch(uploadUrl, {

            method: "PUT",

            body: selectedFile,

            headers: {

                "Content-Type": selectedFile.type

            }

        });

        if (!response.ok) {

            throw new Error("Upload Failed");

        }

        statusEl.textContent =
        "Processing image using AWS Lambda...";

        waitForResized();

    }

    catch(error){

        loader.style.display="none";

        statusEl.textContent="Upload Failed";

        console.error(error);

    }

}

// Poll for Resized Image
function waitForResized(){

    const resizedUrl =
    `https://${bucket}.s3.${region}.amazonaws.com/resized/${selectedFile.name}`;

    let attempts=0;

    const timer=setInterval(async()=>{

        attempts++;

        try{

            const response=await fetch(

                resizedUrl,

                {

                    method:"HEAD",

                    cache:"no-store"

                }

            );

            if(response.ok){

                clearInterval(timer);

                showResized(resizedUrl);

            }

        }

        catch(e){}

        if(attempts>40){

            clearInterval(timer);

            loader.style.display="none";

            statusEl.textContent="Resize Timeout";

        }

    },1000);

}

// Show Resized Image
async function showResized(url){

    const finalUrl = url + "?t=" + Date.now();

    const resizedImg = $("resized");

    resizedImg.style.display = "block";

    resizedImg.src = finalUrl;

    $("resizedName").textContent = selectedFile.name;

    try{

        const response = await fetch(finalUrl,{

            cache:"no-store"

        });

        if(!response.ok){

            throw new Error("Unable to load resized image");

        }

        const blob = await response.blob();

        $("resizedSize").textContent = formatSize(blob.size);

        const img = new Image();

        img.onload = function(){

            $("resizedDimension").textContent =
            `${img.width} × ${img.height}`;

        };

        img.src = finalUrl;

        const compression =
        ((1 - blob.size/selectedFile.size)*100).toFixed(2);

        $("compression").textContent =
        compression + " %";

        loader.style.display = "none";

        statusEl.textContent =
        "✅ Image resized successfully";

        setupDownload(finalUrl);

    }

    catch(error){

        loader.style.display="none";

        statusEl.textContent="Unable to load resized image";

        console.error(error);

    }

}
function setupDownload(url){

    const downloadBtn = $("downloadBtn");

    downloadBtn.style.display = "block";

    downloadBtn.onclick = async function(e){

        e.preventDefault();

        try{

            const response = await fetch(url,{

                cache:"no-store"

            });

            const blob = await response.blob();

            const objectURL =
            URL.createObjectURL(blob);

            const link =
            document.createElement("a");

            const baseName =
            getBaseName(selectedFile.name);

            const extension =
            getFileExtension(selectedFile.name);

            link.href = objectURL;

            link.download =
            baseName + "_resized." + extension;

            document.body.appendChild(link);

            link.click();

            link.remove();

            URL.revokeObjectURL(objectURL);

        }

        catch(error){

            console.error(error);

            alert("Download failed");

        }

    };

}