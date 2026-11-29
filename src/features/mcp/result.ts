/**
 * What an MCP tool sends back. Claude reads the `text`, so we send tidy JSON.
 * `isError: true` tells Claude the call failed and the text explains how to fix it.
 */
export function ok(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

export function fail(message: string) {
  return { content: [{ type: 'text' as const, text: message }], isError: true };
}
