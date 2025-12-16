import { Save, Send } from "lucide-react";

export function FormActions() {
  const handleSaveDraft = () => {
    // In a real application, this would save to database or local storage
    alert("Draft saved successfully!");
  };

  const handleSubmit = () => {
    // In a real application, this would submit the form
    alert("Form submitted successfully!");
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-end border-t border-gray-200 dark:border-gray-600 pt-6">
      <button
        type="button"
        onClick={handleSaveDraft}
        className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <Save className="w-5 h-5" />
        <span>Save Draft</span>
      </button>
      
      <button
        type="button"
        onClick={handleSubmit}
        className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors shadow-md hover:shadow-lg"
      >
        <Send className="w-5 h-5" />
        <span>Submit Transaction</span>
      </button>
    </div>
  );
}
