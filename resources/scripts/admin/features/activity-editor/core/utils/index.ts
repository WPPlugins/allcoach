export function isValidUrl(url: string) {
	try {
		new URL(url);
		return true;
	} catch (_e) {
		return false;
	}
}

export function getUrlFromString(str: string) {
	if (isValidUrl(str)) return str;
	try {
		if (str.includes('.') && !str.includes(' ')) {
			return new URL(`https://${str}`).toString();
		}
	} catch (_e) {
		return null;
	}
}

// export const getPrevText = (editor: EditorInstance, position: number) => {
// 	const nodes: Node[] = [];
// 	editor.state.doc.nodesBetween(0, position, (node) => {
// 		nodes.push(node);
// 	});
// 	const fragment = Fragment.fromArray(nodes);
// 	const doc = editor.state.doc.copy(fragment);
// 	return (editor.storage.markdown?.serializer?.serialize(doc) ?? '') as string;
// };

// export const getAllContent = (editor: EditorInstance) => {
// 	const fragment = editor.state.doc.content;
// 	const doc = editor.state.doc.copy(fragment);

// 	return (editor.storage.markdown?.serializer?.serialize(doc) ?? '') as string;
// };
