declare module "mammoth/mammoth.browser.min.js" {
  export function extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<{
    value: string;
    messages: Array<{ type: string; message: string }>;
  }>;
  const mammothBrowser: {
    extractRawText: typeof extractRawText;
  };
  export default mammothBrowser;
}
