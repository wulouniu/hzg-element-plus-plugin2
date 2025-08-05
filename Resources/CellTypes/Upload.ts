/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    interface IUploadCellTypeParam extends IInputCellTypeBaseParam {
        multiple: boolean;
        limit?: number;
        accept: string;
        sizeLimit: number;
        listType: UploadListType;
        buttonText: string;
        tipText: string;
        uploadFolder: string;
    }

    enum UploadListType {
        upload,
        pictureList,
        pictureCard,
    }

    export class UploadCellType extends InputCellTypeBase<IUploadCellTypeParam> {

        public isAttachmentCell() {
            return true;
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;

            const cellType = this.cellType;

            const bindingStr =
                `action="#"
:multiple="multiple"
:limit="limit"
:on-exceed="handleExceed"
:on-success="handleSuccess"
:on-remove="handleRemove"
:disabled="disabled || readOnly"
:on-preview="handlePreview"
:before-upload="handleBeforeUpload"
:http-request="httpRequest"
:accept="accept"
:file-list="fileList" `;

            this.addCustomClass("el-upload-custom");

            const getTemplate = () => {

                if (cellType.listType === UploadListType.upload) {

                    return `<el-upload class="upload-demo" ${bindingStr} list-type="text">
                                <el-button :disabled="disabled" size="default" type="primary" v-if="!readOnly">{{buttonText}}</el-button>
                                <template #tip>
                                    <div class="el-upload__tip" :style="{ display: tipDisplay }" v-if="!readOnly">{{tipText}}</div>
                                </template>
                            </el-upload>`;
                }


                if (cellType.listType === UploadListType.pictureCard) {
                    return `<el-upload ${bindingStr} list-type="picture-card">
                                <el-icon>${ElementIconMap.get("plus")}</el-icon>
                            </el-upload>`;
                }

                if (cellType.listType === UploadListType.pictureList) {
                    return `<el-upload ${bindingStr} list-type="picture" class="el-upload-picture-custom">
                                <el-button :disabled="disabled" type="primary" v-if="!readOnly">{{buttonText}}</el-button>

                                <template #tip v-if="!readOnly">
                                    <div class="el-upload__tip" :style="{ display: tipDisplay }" >{{tipText}}</div>
                                </template>
                            </el-upload>`;
                }
            };

            const { CssClassName } = this.CellElement;

            const dialogCustomClass = CssClassName ? `${CssClassName}-upload-dialog` : "";

            const template = `<el-scrollbar>${getTemplate()}
                                  <el-dialog append-to-body v-model="dialogVisible" custom-class="fgc-upload-dialog ${dialogCustomClass}">
                                      <img style="max-width:100%;object-fit:contain;" :src="dialogImageUrl" alt="" />
                                  </el-dialog>
                              </el-scrollbar>`;


            const option = {
                el: "#" + this.uId,
                template: template,
                data() {
                    return {
                        multiple: cellType.multiple,
                        limit: cellType.limit,
                        accept: cellType.accept,
                        sizeLimit: cellType.sizeLimit,
                        uploadFolder: cellType.uploadFolder,
                        buttonText: undefined,
                        tipText: undefined,
                        tipDisplay: cellType.tipText ? "" : "none",
                        disabled: undefined,
                        fileList: [],
                        dialogImageUrl: '',
                        dialogVisible: false,
                        readOnly: null,
                        successSet: new Set()
                    };
                },
                methods: {
                    getValue() {
                        let fileList = this.fileList;
                        if (this.updatingFileList) {
                            fileList = this.updatingFileList;
                        }
                        const text = fileList.map(i => i.fgc_fileName).join("|");
                        return text ? text + "|" : null;
                    },
                    setValue(value) {
                        if (value === this.getValue()) {
                            return;
                        }
                        this.updatingFileList = null;
                        if (value) {
                            const values = value.split("|");
                            const fileList = [];
                            values.forEach(i => {
                                if (i && i.includes("<")) {
                                    return;
                                }
                                var fullName = UploadCellType.getFileName(i);
                                if (fullName && fullName.length > 37 && fullName.charAt(36) === "_") {
                                    const fileName = fullName.substring(37);
                                    fileList.push({
                                        isBoundData: true,
                                        name: fileName,
                                        fgc_fileName: i,
                                        url: UploadCellType.getFileUrl(i)
                                    });
                                }
                            });

                            this.fileList = fileList;
                        } else {
                            this.fileList = [];
                        }
                    },
                    disable() {
                        this.disabled = true;
                        self.addCustomClass("disable");
                    },
                    enable() {
                        this.disabled = false;
                        self.getContainer().removeClass("disable");
                    },
                    setReadOnly(readOnly) {
                        if (cellType.listType === UploadListType.pictureCard) {
                            $(".el-upload--picture-card", self.getContainer()).css("display", readOnly ? "none" : "flex");
                        }
                        this.readOnly = readOnly;
                    },
                    handleSuccess(response, file, fileList) {
                        this.successSet.add(file.uid)
                        file.fgc_fileName = response;
                        file.url = UploadCellType.getFileUrl(response);
                        this.updatingFileList = fileList;
                        self._updateValueUseNewFolder(self.evaluateFormula(self.cellType.uploadFolder)?.toString() ?? "");
                        self.commitValue();
                    },
                    handleExceed(files, fileList) {
                        let error = self.getPluginResource("UploadCellType_OverFileCountLimitError");
                        error = error.replace("${limit}", this.limit);
                        error = error.replace("${length}", files.length);
                        error = error.replace("${total}", files.length + fileList.length);
                        this.$message.error(error);
                    },
                    httpRequest(data) {
                        const root = Forguncy.Helper.SpecialPath.getBaseUrl();
                        const uploadPath = root + "FileDownloadUpload/Upload";
                        const formData = new FormData();
                        formData.append("file", data.file);
                        formData.append("uploadLimitId", self.CellElement.ServerPropertiesId.UploadLimit);
                        formData.append("uploadFolder", self.evaluateFormula(self.cellType.uploadFolder)?.toString() ?? "");
                        $.ajax({
                            url: uploadPath, //Server script to process data
                            type: 'POST',
                            success: (responseData) => {
                                data.onSuccess(responseData);
                            },
                            error: (response) => {
                                const errorMessage = self.isEmpty(response.responseText) ? response.statusText : response.responseText;
                                if (response.status === 400 && errorMessage) {
                                    alert(errorMessage);
                                }
                                data.onError();
                            },
                            data: formData,  // Form data
                            cache: false,  //Options to tell jQuery not to process data or worry about content-type.
                            contentType: false,
                            processData: false,
                            headers: {  //Options to tell server return data with specified type
                                "Accept": "application/json"
                            }
                        });
                    },
                    handlePreview(file) {
                        if (!file.isBoundData && !this.successSet.has(file.uid)) {
                            return;
                        }
                        if (UploadCellType.isImage(file.name)) {
                            this.dialogImageUrl = file.url;
                            this.dialogVisible = true;
                        } else {
                            (<any>Forguncy).Common.download(file.url);
                        }
                    },
                    handleBeforeUpload(file) {
                        if (cellType.accept) {
                            const exts = cellType.accept.split(",").filter(i => i).map(i => i.trim());
                            if (!exts.some(i => file.name.toLowerCase().endsWith(i.toLowerCase()))) {
                                this.$message.error(self.getPluginResource("UploadCellType_FileFormatError"));
                                return false;
                            }
                        }
                        if (cellType.sizeLimit) {
                            if (file.size / 1024 / 1024 > cellType.sizeLimit) {
                                this.$message.error(self.getPluginResource("UploadCellType_OverFileSizeLimitError"));
                                return false;
                            }
                        }
                        return true;
                    },
                    handleRemove(file, fileList) {
                        this.updatingFileList = fileList;
                        self.commitValue();
                    }
                }
            };

            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.buttonText, value => {
                this.vue.buttonText = value?.toString();
            });

            this.watchOnFormulaResultChanged(cellType.tipText, value => {
                this.vue.tipText = value?.toString();
            });

            this.watchOnFormulaResultChanged(cellType.uploadFolder, (newValue) => {
                newValue = this._convertToRealUploadFolder(newValue ?? "");
                this._updateValueUseNewFolder(newValue);
            }, false);
            super.onPageLoaded(info);
        }

        private _convertToRealUploadFolder(uploadFolder: string): string {
            // 如果uploadFolder中包含了|，就不带有文件夹
            if (uploadFolder.includes("|")) {
                console.error(this.getPluginResource("AttachmentCell_UploadFolderError"));
                return "";
            }
            return uploadFolder;
        }

        public _updateValueUseNewFolder(newFolder: string) {
            const fileList = this.vue.updatingFileList;
            if (!fileList) {
                return;
            }
            fileList.forEach((item, index) => {
                if (fileList[index].fgc_fileName) {
                    fileList[index].fgc_fileName = UploadCellType.getFilePath(newFolder, UploadCellType.getFileName(item.fgc_fileName));
                }
            });
            this.commitValue();
        }

        static getFileUrl(fileName: string) {
            return Forguncy.Helper.SpecialPath.getBaseUrl() + Forguncy.ModuleLoader.getCdnUrl("FileDownloadUpload/Download?file=" + encodeURIComponent(fileName));
        }

        static isImage(fileName: string) {
            if (fileName) {
                const pointIndex = fileName.lastIndexOf(".");
                if (pointIndex) {
                    const extension = fileName.toLowerCase().substring(pointIndex + 1, fileName.length);
                    return ["jpg", "jpeg", "png", "gif", "eps", "svg", "bmp", "tif", "tiff"].some(i => i === extension);
                }
            }
            return false;
        }

        static getFileName(path: string) {
            const normalizedPath = this.convertToRealPath(path);
            const parts = normalizedPath.split('/');
            return parts[parts.length - 1];
        }

        static getFilePath(folder: string, fileName: string): string {
            if (!folder) {
                return fileName;
            }
            folder = this.convertToRealPath(folder);
            if (folder.endsWith('/')) {
                return folder + fileName;
            }
            else {
                return folder + '/' + fileName;
            }
        }

        static convertToRealPath(path: string) {
            return path ? path.replace(/[\\/]/g, '/') : path;
        }

    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.UploadCellType, ElementUI", ElementCellTypes.UploadCellType);
