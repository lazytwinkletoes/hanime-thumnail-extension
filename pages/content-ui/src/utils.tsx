// export async function fetchStoryBoardObj(v_url: string) {
//   try {
//     const response = await fetch(v_url);
//     if (!response.ok) {
//       console.log('fetch operation returned nonOK for', v_url);
//       return null;
//     }
//     const htmlData = await response.text();
//     if (!htmlData.includes('hentai_video_storyboards')) {
//       console.log("html data doesn't contain storyboards");
//       return null;
//     }
//     // hentai_video_storyboards
//     // const regex = /"hentai_video_storyboards"\s*:\s*(\[.*?\])/s;
//         // const regex = /"video_storyboards"\s*:\s*(\[.*?\])/s;
//         const regex = /"hentai_video_storyboards"\s*:\s*(\[[^\]]*\])/s;

//     const match = htmlData.match(regex);
//     console.log(htmlData);
//     if (!match) {
//       console.log('match not found');
//       return null;
//     }
//     let l_arr = JSON.parse(match[1]);
//     return l_arr[0]; // Extract the value within the brackets
//   } catch (error) {
//     console.log('error occured while fetching ', v_url);
//     return null;
//   }
// }

export async function fetchStoryBoardObj(v_url: string) {
  try {
    const res = await fetch(v_url);
    if (!res.ok) return null;

    const html = await res.text();
    if (!html.includes('window.__NUXT__')) return null;

    // 1. Parse HTML
    const doc = new DOMParser().parseFromString(html, 'text/html');

    // 2. Find the script containing __NUXT__
    const nuxtScript = [...doc.scripts].find(s => s.textContent?.includes('window.__NUXT__'))?.textContent;

    if (!nuxtScript) return null;

    // 3. Sandbox execution via iframe
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);

    iframe.srcdoc = `
      <script>
        ${nuxtScript}
        parent.postMessage(
          window.__NUXT__?.state?.data?.video?.hentai_video_storyboards?.[0] ?? null,
          "*"
        );
      </script>
    `;

    // 4. Await result
    const result = await new Promise<any>(resolve => {
      window.addEventListener('message', e => resolve(e.data), { once: true });
    });

    iframe.remove();
    return result;
  } catch (err) {
    console.error('storyboard fetch failed', err);
    return null;
  }
}

export async function mySleep(ms) {
  await new Promise(resolve => setTimeout(resolve, ms));
}

export function mySleepPromise(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to find all anchor elements with specified class names in a given node
export const findAnchorElementsWithClasses = (node: Node, classNames: string[]): HTMLAnchorElement[][] => {
  const results: HTMLAnchorElement[][] = classNames.map(() => []); // Create an array of empty arrays for each class name

  const findAnchors = (currentNode: Node) => {
    if (currentNode instanceof HTMLElement) {
      // Check if the current node is an anchor
      if (currentNode.tagName === 'A') {
        classNames.forEach((className, index) => {
          if (currentNode.classList.contains(className)) {
            results[index].push(currentNode); // Add to the corresponding class name's array
          }
        });
      }
      // Recursively check all child nodes
      currentNode.childNodes.forEach(child => findAnchors(child));
    }
  };

  findAnchors(node); // Start the recursive search
  return results; // Return the array of arrays
};
