import React, { useCallback, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';

// 🔥 FIX: Changed all extension imports to Named Imports { }
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { Link } from '@tiptap/extension-link';
import { Image } from '@tiptap/extension-image';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { FontFamily } from '@tiptap/extension-font-family';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Placeholder } from '@tiptap/extension-placeholder';
import { FontSize } from '../../extensions/FontSize'; // Custom extension

import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, 
  AlignLeft, AlignCenter, AlignRight, AlignJustify, 
  List, ListOrdered, Quote, Undo, Redo, Link as LinkIcon, Image as ImageIcon, 
  Table as TableIcon, Superscript as SuperIcon, Subscript as SubIcon 
} from 'lucide-react';

// --- MENU BAR COMPONENT ---
const MenuBar = ({ editor }) => {
  if (!editor) return null;

  const addImage = useCallback(() => {
    const url = window.prompt('Enter image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const btnClass = (isActive) => 
    `p-2 rounded hover:bg-gray-200 transition-colors ${isActive ? 'bg-[#2F3293] text-white' : 'text-gray-700'}`;

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-300 bg-gray-50 rounded-t-lg sticky top-0 z-10">
      
      {/* FONT FAMILY */}
      <select 
        className="p-1 border border-gray-300 rounded text-sm w-32"
        onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
      >
        <option value="Inter">Inter</option>
        <option value="Arial">Arial</option>
        <option value="Georgia">Georgia</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
      </select>

      {/* FONT SIZE */}
      <select 
        className="p-1 border border-gray-300 rounded text-sm w-20"
        onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()}
      >
        <option value="12px">12px</option>
        <option value="14px">14px</option>
        <option value="16px">16px</option>
        <option value="18px">18px</option>
        <option value="20px">20px</option>
        <option value="24px">24px</option>
        <option value="30px">30px</option>
      </select>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* COLORS */}
      <div className="flex flex-col items-center gap-0">
        <label className="text-[9px] font-bold text-gray-500 uppercase leading-none">Text</label>
        <input
            type="color"
            onInput={event => editor.chain().focus().setColor(event.target.value).run()}
            value={editor.getAttributes('textStyle').color || '#000000'}
            className="w-6 h-6 p-0 border-0 cursor-pointer"
            title="Text Color"
        />
      </div>
      <div className="flex flex-col items-center gap-0">
        <label className="text-[9px] font-bold text-gray-500 uppercase leading-none">Bg</label>
        <input
            type="color"
            onInput={event => editor.chain().focus().toggleHighlight({ color: event.target.value }).run()}
            value={editor.getAttributes('highlight').color || '#ffffff'}
            className="w-6 h-6 p-0 border-0 cursor-pointer"
            title="Highlight Color"
        />
      </div>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* FORMATTING */}
      <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btnClass(editor.isActive('bold'))} title="Bold">
        <Bold size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btnClass(editor.isActive('italic'))} title="Italic">
        <Italic size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={btnClass(editor.isActive('underline'))} title="Underline">
        <UnderlineIcon size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={btnClass(editor.isActive('strike'))} title="Strikethrough">
        <Strikethrough size={16} />
      </button>
      
      <button type="button" onClick={() => editor.chain().focus().toggleSuperscript().run()} className={btnClass(editor.isActive('superscript'))} title="Superscript">
        <SuperIcon size={14} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleSubscript().run()} className={btnClass(editor.isActive('subscript'))} title="Subscript">
        <SubIcon size={14} />
      </button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* ALIGNMENT */}
      <button type="button" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={btnClass(editor.isActive({ textAlign: 'left' }))}>
        <AlignLeft size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={btnClass(editor.isActive({ textAlign: 'center' }))}>
        <AlignCenter size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={btnClass(editor.isActive({ textAlign: 'right' }))}>
        <AlignRight size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={btnClass(editor.isActive({ textAlign: 'justify' }))}>
        <AlignJustify size={16} />
      </button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* LISTS */}
      <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btnClass(editor.isActive('bulletList'))}>
        <List size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btnClass(editor.isActive('orderedList'))}>
        <ListOrdered size={16} />
      </button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* INSERTS */}
      <button type="button" onClick={setLink} className={btnClass(editor.isActive('link'))} title="Link">
        <LinkIcon size={16} />
      </button>
      <button type="button" onClick={addImage} className={btnClass(false)} title="Image">
        <ImageIcon size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btnClass(editor.isActive('blockquote'))} title="Quote">
        <Quote size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className={btnClass(false)} title="Insert Table">
        <TableIcon size={16} />
      </button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      {/* UNDO/REDO */}
      <button type="button" onClick={() => editor.chain().focus().undo().run()} className={btnClass(false)}>
        <Undo size={16} />
      </button>
      <button type="button" onClick={() => editor.chain().focus().redo().run()} className={btnClass(false)}>
        <Redo size={16} />
      </button>
    </div>
  );
};

// --- MAIN EDITOR ---
const TiptapEditor = ({ content, onChange, placeholder = "Start typing..." }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontFamily,
      FontSize,
      Subscript,
      Superscript,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
    ],
    content: content || '',
    editorProps: {
        attributes: {
            class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl mx-auto focus:outline-none min-h-[300px] p-4 max-w-none',
        },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
        editor.commands.setContent(content || '');
    }
  }, [content, editor]);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm focus-within:ring-2 focus-within:ring-[#2F3293] transition-all">
      <MenuBar editor={editor} />
      <div className="bg-white">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

export default TiptapEditor;