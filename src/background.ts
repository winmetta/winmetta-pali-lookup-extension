/** The context menu: opens the side panel and hands it the selected text. Nothing is sent anywhere. */
const MENU_ID = "look-up-pali";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Look up Pāḷi: “%s”",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || tab?.windowId === undefined) return;
  // open() needs the click's user gesture, so it comes before anything asynchronous.
  void chrome.sidePanel.open({ windowId: tab.windowId });
  void chrome.storage.session.set({
    lookup: { text: info.selectionText ?? "", at: Date.now() },
  });
});
