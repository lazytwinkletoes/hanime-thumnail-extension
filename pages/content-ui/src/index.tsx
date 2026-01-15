import { createRoot, Root } from 'react-dom/client';
import App from '@src/App';
import { ReactDOM } from 'react';
import tailwindcssOutput from '../dist/tailwind-output.css?inline';
import Thumb from './Thumb';
import { fetchStoryBoardObj, findAnchorElementsWithClasses, mySleep, mySleepPromise } from './utils';

const element_root_map = new Map<HTMLElement, Root>();
const element_uri_map = new Map<HTMLElement, string>();

let config = {
  numSkips: 3,
  skipDelay: 600,
  previewDelay: 500,
  displayAll: false,
  leaveItOn: false,
};

async function reloadConfig() {
  try {
    const { 'ext-thumb-config': storedConfig } = await new Promise(resolve => {
      chrome.storage.sync.get(['ext-thumb-config'], result => resolve(result));
    });

    // If storedConfig exists, use it; otherwise, keep the default config
    config = storedConfig || defaultConfig;
    // console.log('Current config:', config);
  } catch (error) {
    console.log("can't reload the config", error);
  }
}

async function mouseEnterCallback(element: HTMLAnchorElement) {
  await mySleep(config.previewDelay);
  await reloadConfig();
  if (element.matches(':hover')) {
    // console.log('still hovered processing....');
  } else if (config.displayAll) {
    // console.log("displaying every preview at once");
  } else {
    // console.log('mouse left not processing.....');
    return;
  }
  if (element_root_map.get(element)) {
    return;
  }
  const child0 = element.children[0].children[0]; //div containing image
  const rootDiv = document.createElement('div');
  rootDiv.className = 'storyboard-thumbs-container-container';
  child0.appendChild(rootDiv);
  let new_shadow_root = createRoot(rootDiv);
  element_root_map.set(element, new_shadow_root);

  let story_board_uri = element_uri_map.get(element);
  if (!story_board_uri) {
    story_board_uri = await fetchStoryBoardObj(element.href);
    if (!story_board_uri) {
      console.log('failed to fetch storyboard uri for ', element.href);
      return;
    }
    element_uri_map.set(element, story_board_uri);
  }

  element_root_map.get(element)?.render(<Thumb thumbObj={story_board_uri} config={config} />);
}

function process_element(element: HTMLAnchorElement) {
  console.log('processing element');
  if (config.displayAll) {
    mouseEnterCallback(element);
  } else {
    element.children[0].addEventListener('mouseenter', () => {
      mouseEnterCallback(element);
    });

    element.children[0].addEventListener('mouseleave', () => {
      if (config.leaveItOn) return;
      element_root_map.get(element)?.unmount();
      element_root_map.delete(element);
    });
  }
}

function process_elementTouch(element: HTMLAnchorElement) {
  if (config.displayAll) {
    mouseEnterCallback(element);
  } else {
    element.children[0].children[0].addEventListener('mouseenter', async () => {
      // console.log("mouse entered")
      await mouseEnterCallback(element);
    });

    element.children[0].children[0].addEventListener('mouseleave', () => {
      if (config.leaveItOn) return;
      element_root_map.get(element)?.unmount();
      element_root_map.delete(element);
    });
  }
}

/////////////logic starts here

function startMutationObserver() {
  const topListContainerList = document.getElementsByClassName('container');
  if (topListContainerList.length < 1) {
    console.log("Unable to get 'search' class elements");
  }
  const topListContainer = topListContainerList[0]; //mutation target node

  function mutationCallback(mutation_list: MutationRecord[], observer: MutationObserver) {
    for (let mutation of mutation_list) {
      if (mutation.type === 'childList') {
        for (let node of mutation.addedNodes) {
          let elementsArr = findAnchorElementsWithClasses(node, ['search-result__item', 'no-touch']);
          // console.log(elementsArr);
          elementsArr[0].forEach(element => {
            // console.log("processing with new stuff---------", element);
            process_element(element);
          });
          elementsArr[1].forEach(element => {
            // console.log("processing with new stuff---------touch", element);
            process_elementTouch(element);
          });
        }
      }
    }
  }

  const container_mutation_observer = new MutationObserver(mutationCallback);

  container_mutation_observer.observe(topListContainer, { childList: true, subtree: true });
}

async function mainFunction() {
  await reloadConfig();
  const element_touch_list = document.getElementsByClassName('no-touch');
  const element_list = document.getElementsByClassName('search-result__item');
  // console.log([element_touch_list.length, element_list.length]);
  Array.from(element_touch_list).forEach(element => {
    process_elementTouch(element);
  });
  Array.from(element_list).forEach(element => {
    process_element(element);
  });

  startMutationObserver();
}

mainFunction();

// if (chrome.storage) {
//   chrome.storage.sync.get(['ext-thumb-config'], result => {
//     if (result['ext-thumb-config']) {
//       config = result['ext-thumb-config'];
//     }
//     startTimeout();
//   });
// } else {
//   startTimeout();
// }
