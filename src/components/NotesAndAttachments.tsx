import { useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";

export function NotesAndAttachments() {
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setAttachments([...attachments, ...newFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 border-t border-gray-200 dark:border-gray-600 pt-4">
      <h4 className="text-gray-900 dark:text-gray-100 flex items-center gap-2 text-sm">
        <FileText className="w-4 h-4" />
        Additional Information
      </h4>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
          Description / Notes
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add any additional notes or comments about this transaction..."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {description.length} characters
        </p>
      </div>

      {/* Attachments */}
      <div>
        <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
          <div className="flex items-center gap-2">
            <Paperclip className="w-4 h-4" />
            <span>Attachments</span>
          </div>
        </label>
        
        <div className="space-y-2">
          {/* File input */}
          <div>
            <input
              type="file"
              id="file-upload"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors bg-white dark:bg-gray-700"
            >
              <Paperclip className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Choose files or drag and drop
              </span>
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              PDF, JPG, PNG, DOC, XLS (Max 10MB per file)
            </p>
          </div>

          {/* Attached files list */}
          {attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {attachments.length} file{attachments.length > 1 ? "s" : ""} attached
              </p>
              <div className="space-y-1">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Paperclip className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-900 dark:text-gray-100 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeAttachment(index)}
                      className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors flex-shrink-0"
                      aria-label="Remove attachment"
                    >
                      <X className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}