import { tweetsData } from './data.js';
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';


const CURRENT_HANDLE = '@Scrimba'; 

const storedTweets = localStorage.getItem('tweetsData');
if (storedTweets) {
  try {
    const parsed = JSON.parse(storedTweets);
    if (Array.isArray(parsed)) {
      tweetsData.length = 0;
      tweetsData.push(...parsed);
    }
  } catch (e) {
    console.warn('Errore parse localStorage:', e);
  }
}


function saveTweets() {
  localStorage.setItem('tweetsData', JSON.stringify(tweetsData));
}


document.addEventListener('click', function (e) {
  const likeEl     = e.target.closest('[data-like]');
  const rtEl       = e.target.closest('[data-retweet]');
  const replyIcon  = e.target.closest('[data-reply]');
  const replyBtn   = e.target.closest('[data-reply-btn]');
  const delTweet   = e.target.closest('[data-delete]');
  const delReplyEl = e.target.closest('[data-del-reply]');

  if (likeEl) {
    handleLikeClick(likeEl.dataset.like);
  } else if (rtEl) {
    handleRetweetClick(rtEl.dataset.retweet);
  } else if (replyIcon) {
    handleReplyClick(replyIcon.dataset.reply);
  } else if (replyBtn) {
    handleReplyBtnClick(replyBtn.dataset.replyBtn);
  } else if (delTweet) {
    handleDeleteTweetClick(delTweet.dataset.delete);
  } else if (delReplyEl) {
    handleDeleteReplyClick(delReplyEl.dataset.parent, delReplyEl.dataset.delReply);
  } else if (e.target.id === 'tweet-btn') {
    handleTweetBtnClick();
  }
});


function handleLikeClick(tweetId) {
  const t = tweetsData.find((x) => x.uuid === tweetId);
  if (!t) return;
  t.isLiked = !t.isLiked;
  t.likes += t.isLiked ? 1 : -1;
  render();
}

function handleRetweetClick(tweetId) {
  const t = tweetsData.find((x) => x.uuid === tweetId);
  if (!t) return;
  t.isRetweeted = !t.isRetweeted;
  t.retweets += t.isRetweeted ? 1 : -1;
  render();
}

function handleReplyClick(tweetId) {
  const box = document.getElementById(`replies-${tweetId}`);
  if (box) box.classList.toggle('hidden');
}

function handleTweetBtnClick() {
  const tweetInput = document.getElementById('tweet-input');
  if (!tweetInput) return;
  const text = tweetInput.value.trim();
  if (!text) return;

  tweetsData.unshift({
    handle: CURRENT_HANDLE,
    profilePic: 'images/scrimbalogo.png',
    likes: 0,
    retweets: 0,
    tweetText: text,
    replies: [],
    isLiked: false,
    isRetweeted: false,
    uuid: uuidv4(),
  });

  render();
  tweetInput.value = '';
}

function handleReplyBtnClick(tweetId) {
  const t = tweetsData.find((x) => x.uuid === tweetId);
  if (!t) return;

  const input = document.getElementById(`reply-input-${tweetId}`);
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  t.replies.push({
    handle: CURRENT_HANDLE,
    profilePic: 'images/scrimbalogo.png',
    tweetText: text,
    uuid: uuidv4(),
  });

  input.value = '';
  render();
  document.getElementById(`replies-${tweetId}`)?.classList.remove('hidden');
}


function handleDeleteTweetClick(tweetId) {
  const idx = tweetsData.findIndex((t) => t.uuid === tweetId);
  if (idx === -1) return;

  if (tweetsData[idx].handle !== CURRENT_HANDLE) {
    alert('Puoi eliminare solo i tuoi tweet.');
    return;
  }

  tweetsData.splice(idx, 1);
  render();
}


function handleDeleteReplyClick(parentTweetId, replyId) {
  const t = tweetsData.find((x) => x.uuid === parentTweetId);
  if (!t) return;

  const idx = t.replies.findIndex((r) => r.uuid === replyId);
  if (idx === -1) return;

  if (t.replies[idx].handle !== CURRENT_HANDLE) {
    alert('Puoi eliminare solo i tuoi commenti.');
    return;
  }

  t.replies.splice(idx, 1);
  render();
  document.getElementById(`replies-${parentTweetId}`)?.classList.remove('hidden');
}


function getFeedHtml() {
  let feedHtml = ``;

  tweetsData.forEach(function (tweet) {
    const likeIconClass = tweet.isLiked ? 'liked' : '';
    const retweetIconClass = tweet.isRetweeted ? 'retweeted' : '';
    const canDeleteTweet = tweet.handle === CURRENT_HANDLE;

    let repliesHtml = '';
    if (tweet.replies.length > 0) {
      tweet.replies.forEach(function (reply) {
        const canDeleteReply = reply.handle === CURRENT_HANDLE;
        repliesHtml += `
          <div class="tweet-reply">
            <div class="tweet-inner">
              <img src="${reply.profilePic}" class="profile-pic">
              <div>
                <p class="handle">${reply.handle}</p>
                <p class="tweet-text">${reply.tweetText}</p>
                ${canDeleteReply ? `
                  <span>
                    <i class="fa-solid fa-trash tweet-delete"
                       title="Elimina commento"
                       data-del-reply="${reply.uuid}"
                       data-parent="${tweet.uuid}"></i>
                  </span>` : ``}
              </div>
            </div>
          </div>`;
      });
    }

    feedHtml += `
      <div class="tweet">
        <div class="tweet-inner">
          <img src="${tweet.profilePic}" class="profile-pic">
          <div>
            <p class="handle">${tweet.handle}</p>
            <p class="tweet-text">${tweet.tweetText}</p>
            <div class="tweet-details">
              <span class="tweet-detail">
                <i class="fa-regular fa-comment-dots" data-reply="${tweet.uuid}"></i>
                ${tweet.replies.length}
              </span>
              <span class="tweet-detail">
                <i class="fa-solid fa-heart ${likeIconClass}" data-like="${tweet.uuid}"></i>
                ${tweet.likes}
              </span>
              <span class="tweet-detail">
                <i class="fa-solid fa-retweet ${retweetIconClass}" data-retweet="${tweet.uuid}"></i>
                ${tweet.retweets}
              </span>
              ${canDeleteTweet ? `
              <span class="tweet-detail">
                <i class="fa-solid fa-trash tweet-delete"
                   title="Elimina tweet"
                   data-delete="${tweet.uuid}"></i>
              </span>` : ``}
            </div>
          </div>
        </div>

        <div class="hidden" id="replies-${tweet.uuid}">
          ${repliesHtml}
          <div class="tweet-input-area">
            <img src="images/scrimbalogo.png" class="profile-pic">
            <textarea placeholder="What's happening?" id="reply-input-${tweet.uuid}"></textarea>
          </div>
          <button type="button" data-reply-btn="${tweet.uuid}">Reply</button>
        </div>
      </div>`;
  });

  return feedHtml;
}

function render() {
  document.getElementById('feed').innerHTML = getFeedHtml();
  saveTweets();
}

render();
