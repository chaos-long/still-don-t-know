(async () => {
  const root = document.querySelector('#story-app');
  const data = document.querySelector('#published-story-data');
  if (!root || !data) return;

  try {
    const project = window.creatorProject.validateFile(JSON.parse(data.textContent));
    const story = window.creatorProject.toStory(project);
    story.id = 'published-' + project.id;
    const checkpoint = await window.labProgress.open('losemoneylosein4');
    const { choiceSignature } = await window.labProgress.catalog;
    window.mountStoryPlayer(root, story, { checkpoint, choiceSignature });
  } catch (error) {
    console.error('Không mở được kịch bản đã xuất bản.', error);
    root.innerHTML = '<p>Không mở được bài thực hành.</p><a href="index.html">Về trang chủ</a>';
  }
})();
