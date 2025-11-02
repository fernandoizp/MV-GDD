
import React, { useState, useEffect } from 'react';
import { EditIcon, SaveIcon } from './IconComponents';

interface EditableSectionProps {
  title: string;
  content: string;
  onSave: (newContent: string) => void;
  isTextArea?: boolean;
  children?: React.ReactNode;
}

const EditableSection: React.FC<EditableSectionProps> = ({ title, content, onSave, isTextArea = false, children }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentContent, setCurrentContent] = useState(content);

  useEffect(() => {
    setCurrentContent(content);
  }, [content]);

  const handleSave = () => {
    onSave(currentContent);
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    setCurrentContent(content);
    setIsEditing(false);
  }

  return (
    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 mb-4 transition-all duration-300 hover:border-purple-500/50">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold text-purple-300">{title}</h3>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-full bg-gray-700 hover:bg-purple-600"
            aria-label={`Editar ${title}`}
          >
            <EditIcon />
          </button>
        )}
      </div>
      
      {isEditing ? (
        <div>
          {isTextArea ? (
            <textarea
              value={currentContent}
              onChange={(e) => setCurrentContent(e.target.value)}
              className="w-full h-40 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          ) : (
            <input
              type="text"
              value={currentContent}
              onChange={(e) => setCurrentContent(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          )}
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={handleCancel} className="px-3 py-1 bg-gray-600 hover:bg-gray-500 rounded-md text-sm transition-colors">Cancelar</button>
            <button onClick={handleSave} className="px-3 py-1 bg-purple-600 hover:bg-purple-500 rounded-md text-sm transition-colors flex items-center gap-1">
              <SaveIcon /> Guardar
            </button>
          </div>
        </div>
      ) : (
         <div className="text-gray-300 whitespace-pre-wrap">{children ? children : content}</div>
      )}
    </div>
  );
};

export default EditableSection;
