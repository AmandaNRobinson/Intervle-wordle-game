// const colorCode = {
//   0: "correct-letter",
//   1: "one-away",
//   2: "two-away",
//   3: "two-away",
//   4: "four-away",
//   5: "four-away",
//   6: "six-away",
//   7: "six-away",
//   8: "eight-away",
//   9: "eight-away",
//   10: "ten-away",
//   11: "ten-away",
//   12: "twelve-away",
//   13: "twelve-away",
// };

const colorCode = {
  0: "correct-letter",
  1: "two-away",
  2: "two-away",
  3: "four-away",
  4: "four-away",
  5: "eight-away",
  6: "eight-away",
  7: "twelve-away",
  8: "twelve-away",
  9: "",
  10: "",
  11: "",
  12: "",
  13: "",
};

// const emojiCode = {
//   0: "\uD83E\uDD73",
//   1: "\uD83E\uDD75",
//   2: "\uD83D\uDD25",
//   3: "\uD83D\uDD25",
//   4: "\uD83C\uDF24",
//   5: "\uD83C\uDF24",
//   6: "\u2601",
//   7: "\u2601",
//   8: "\uD83D\uDCA7",
//   9: "\uD83D\uDCA7",
//   10: "\uD83E\uDDCA",
//   11: "\uD83E\uDDCA",
//   12: "\uD83E\uDD76",
//   13: "\uD83E\uDD76",
// };

const emojiCode = {
  0: "\u{1F7E9}",
  1: "\u{1F7E7}",
  2: "\u{1F7E7}",
  3: "\u{1F7E8}",
  4: "\u{1F7E8}",
  5: "\u{1F7E6}",
  6: "\u{1F7E6}",
  7: "\u{1F7EA}",
  8: "\u{1F7EA}",
  9: "\u{2B1C}",
  10: "\u{2B1C}",
  11: "\u{2B1C}",
  12: "\u{2B1C}",
  13: "\u{2B1C}",
};

var target = "zebra";
var allDists = [[]];
var allGuesses = [[]];

var guessLetters = [];
var attempts = 0;
var gameOver = false; // Set once the word is found or the guesses run out

// Added to the shared score when the player used Possible Letters
const LETTERS_SEEN_SYMBOL = " \u{1F4A1}"; // Light bulb
var lettersSeen = false;

$(document).ready(function () {
  $("#rulesModal").modal("show");
  $('[data-bs-toggle="tooltip"]').tooltip();

  setTargetDaily();

  document.addEventListener("keydown", function (event) {
    // Leave browser shortcuts such as Ctrl+R and Cmd+C alone
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    // Don't type into the game behind an open popup
    if ($(".modal.show").length) {
      return;
    }

    buttonAnimate(event.key);
    if (isLetter(event.key)) {
      handleLetter(event.key);
    } else if (event.key === "Backspace") {
      handleBackspace();
    } else if (event.key === "Enter") {
      handleEnter();
    }
  });

  var keyboardKeys = $(".keyboard-key");
  for (var i = 0; i < keyboardKeys.length; i++) {
    keyboardKeys[i].addEventListener("click", function () {
      var keyInHTML = $(this).text();
      //alert("you just pressed " + keyInHTML);
      if (keyInHTML.toLowerCase() === "enter") {
        handleEnter();
      } else if (isLetter(keyInHTML)) {
        handleLetter(keyInHTML);
      } else {
        handleBackspace();
      }
    });
  }

  $(".keyboard-checkbox").on("change", function () {
    setKeyboardLayout(this.checked ? "alpha" : "qwerty");
  });

  $(".letters-seen-symbol").text(LETTERS_SEEN_SYMBOL);

  // The first use affects the score, so ask before showing the letters.
  // Once the game is over the score is final and there's nothing to warn about.
  $(".possible-letters-button").on("click", function () {
    this.blur(); // Otherwise pressing Enter to guess would click it again
    if (lettersSeen || gameOver) {
      $("#poss-letters").collapse("toggle");
    } else {
      $("#lettersModal").modal("show");
    }
  });

  $(".confirm-letters").on("click", function () {
    lettersSeen = true;
    $("#poss-letters").collapse("show");
  });

  $(".color-key-button").on("click", function () {
    $(this).toggleClass("selected");
  })

  // The starting theme is set in index.html, before the page is drawn
  $(".theme-toggle").on("click", function () {
    this.blur(); // Otherwise pressing Enter to guess would click it again
    var theme = getTheme() === "dark" ? "light" : "dark";
    setTheme(theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {
      // Storage is blocked, so the choice only lasts until the page is closed
    }
    themeChosen = true;
  });

  // Follow the device setting until the player picks a theme
  var themeChosen = false;
  try {
    themeChosen = localStorage.getItem("theme") !== null;
  } catch (e) {}
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (event) {
    if (!themeChosen) {
      setTheme(event.matches ? "dark" : "light");
    }
  });
});

function getTheme() {
  return document.documentElement.getAttribute("data-bs-theme");
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
}

function handleLetter(keyPressed) {
  if (gameOver) {
    return;
  }

  let currentBox = $(".current-box");
  if (currentBox.length) {
    currentBox.html(keyPressed.toString());

    // Did they just type a letter into the final box of this row?
    // To check this, we find the parent of the current guess-box,
    // and see if it is the last element (:last-child) of the row
    if (!currentBox.parent().is(":last-child")) {
      nextBox = currentBox.parent().next().children(".guess-box");
      currentBox.addClass("contains-guess");

      // Now we make the next box the current-box.  This is safe
      // because we know it's not the last box in the row.
      currentBox.removeClass("current-box");
      nextBox.addClass("current-box");
      guessLetters.push(keyPressed);
    } else {
      // If it _was_ the last box, then we no longer have a
      // current-box.  This ensures that if they type another
      // character, it won't overwrite the last one
      currentBox.addClass("contains-guess");
      currentBox.removeClass("current-box");
      guessLetters.push(keyPressed);
    }
  }
  // They didn't type a letter, but did they type a backspace?
  // If so, we want to delete the character from the previously
  // filled box
}

function handleBackspace() {
  if (gameOver) {
    return;
  }

  let currentBox = $(".current-box");

  // We check if either:
  // - There is no current box (the row is filled with letters)
  // - The current box is not the first one on the row
  // One of these needs to be true if we are going to let them
  // backspace over the last letter
  if (!currentBox.length || !currentBox.parent().is(":first-child")) {
    // Are we on a full row (no current box)?  If so, then
    // the previous box (the one we're going to delete) is
    // the last guess-box on the currently active row, which
    // we find by finding the last guess-box among all the
    // guess-col classed elements of the current-row
    if (!currentBox.length) {
      prevBox = $(".current-row")
        .children(".guess-col")
        .children(".guess-box:last");
    } else {
      // Otherwise, if there is a current box, then it's easier
      // to find the previous box; we just find the previous
      // guess-col and take its guess-box child
      prevBox = currentBox.parent().prev().children(".guess-box");
    }

    // Erase the previously typed letter
    prevBox.html("");
    prevBox.removeClass("contains-guess");

    guessLetters.pop();

    // If the row wasn't full, then there was a current-box
    // and so we need to remove that class before making the
    // previous box the current one
    if (currentBox.length) {
      currentBox.removeClass("current-box");
      //guessLetters.pop();
    }

    prevBox.addClass("current-box");
  } else {
    //alert("cannot backspace from first box");
  }
}

function handleEnter() {
  if (gameOver) {
    return;
  }

  let currentBox = $(".current-box");

  if (!currentBox.length) {
    //check if valid guess
    //convert guessLetters to a lowercase String, guessWord
    var guessWord = guessLetters.join("").toLowerCase();
    //console.log("got here!");
    //compare guessWord with the possible guesses
    if (guessOptions.has(guessWord)) {
      allGuesses.push(guessWord);
      compareGuess(guessWord);
    } else {
      alert(guessWord + " is Not a valid guess :(");
    }
  }
}

// Briefly highlights the on-screen key that matches a physical key press
function buttonAnimate(key) {
  var activeButton;
  if (isLetter(key)) {
    activeButton = $(".letter-key").filter(function () {
      return $(this).text() === key.toLowerCase();
    });
  } else if (key === "Backspace") {
    activeButton = $(".backspace-key");
  } else if (key === "Enter") {
    activeButton = $(".enter-key");
  } else {
    return;
  }

  activeButton.addClass("pressed-key");
  setTimeout(function () {
    activeButton.removeClass("pressed-key");
  }, 100);
}

function compareGuess(guessWord) {
  var guessVals = new Array(5);
  attempts++;

  //for each index in guessWord, compare the letter to the one in that index of the target then give results based on that

  if (guessWord == target) {
    guessVals = [0, 0, 0, 0, 0];
    allDists.push(guessVals);
    guessResults();
    setTimeout(foundAnswer(), 500);
  } else {
    for (var i = 0; i < target.length; i++) {
      var thisDist = Math.abs(guessWord.charCodeAt(i) - target.charCodeAt(i));

      if (thisDist <= 13) {
        guessVals[i] = thisDist;
      } else {
        guessVals[i] = Math.abs(26 - thisDist);
      }
    }
    allDists.push(guessVals);
    guessResults();
    showLetters();

    // ROWS is defined in render.js
    if (attempts >= ROWS) {
      outOfTurns();
    }
  }
}

function guessResults() {
  //Changes the colors based on distance
  //alert(allDists);
  for (var i = 0; i < 5; i++) {
    var current = $(".current-row")
      .children()
      .children(".contains-guess:first");

    current.removeClass("contains-guess");
    current.addClass(colorCode[allDists[allDists.length - 1][i]]);
  }
  //alert(allDists);
  nextGuess();
}

function nextGuess() {
  guessLetters = [];
  currentRow = $(".current-row");
  nextRow = currentRow.next();
  currentRow.removeClass("current-row");
  nextRow.children(".guess-col").children(".box-1").addClass("current-box");
  nextRow.addClass("current-row");
}

function foundAnswer() {
  currentRow = $(".current-row");
  currentRow.removeClass("current-row");
  currentRow
    .children("guess-col")
    .children(".box-1")
    .removeClass("current-box");
  // alert("Great Job! You got the word in " + attempts + " attempts!");
  shareScore(true);
}

function outOfTurns() {
  shareScore(false);
}

// Ends the game and shows the score popup
function shareScore(won) {
  gameOver = true;

  var gameNum;
  var scoreVal;
  var showGuesses = "";

  const millisecondsInADay = 24 * 60 * 60 * 1000;
  const daysSinceEpoch = Math.floor(Date.now() / millisecondsInADay);

  gameNum = daysSinceEpoch - 19540;

  scoreVal = attempts;
  if (!won) {
    scoreVal = "X";
  }

  for (var i = 0; i < allGuesses.length; i++) {
    for (var j = 0; j < allGuesses[i].length; j++) {
      showGuesses += emojiCode[allDists[i][j]] + " ";
      console.log(emojiCode[allDists[i][j]]);
    }
    showGuesses += "\n";
  }
  //console.log(showGuesses);

  $("#scoreModal").modal("show");

  $(".score-modal-title").html(
    won
      ? "Great Job! You got the word in " + attempts + " attempts!"
      : "Aw drat! Out of turns :/ The word was " + target.toUpperCase()
  );

  var scoreText =
    "Intervle.fun " +
    gameNum +
    " " +
    scoreVal +
    "/6" +
    (lettersSeen ? LETTERS_SEEN_SYMBOL : "") +
    "\n" +
    showGuesses;

  var scoreLines = scoreText.split("\n");
  var scoreLinesCount = scoreLines.length;

  $(".score-modal-body").html(
    'Click Share to copy your score for sharing: <br/><br/><textarea rows="' +
      scoreLinesCount +
      '" id="copyText" style="border: none; resize: none; text-align: center;">' +
      scoreText +
      '</textarea><br><button class="share-button btn" id="shareScore" type="button" data-clipboard-target="#copyText" data-bs-toggle="popover" data-bs-placement="top" data-bs-content="Copied!">Share</button>'
  );

  $('[data-bs-toggle="popover"]').popover();
  $('[data-bs-toggle="popover"]').on('shown.bs.popover', function () {
      var $pop = $(this);
      setTimeout(function(){
        $pop.popover('hide');
      }, 2000); // 2000 milliseconds = 2 seconds
    });

  var clipboard = new ClipboardJS("#shareScore");
  clipboard.on('success', function(e) {
    e.clearSelection(); // Clear the selection immediately after copying
  });
}

function showLetters() {
  var possibleLetters = [[], [], [], [], []];

  //saves the last guess and the distance for each index
  var lastGuess = allGuesses[allGuesses.length - 1];
  var lastDists = allDists[allDists.length - 1];

  console.log(lastDists);

  //only adds one option if there's only one
  for (var i = 0; i < 5; i++) {
    var guessChar = lastGuess.charAt(i);
    var low = 1;
    var high = 1;
    var ordinalGuess = guessChar.charCodeAt(0) - 97;

    //only adds one option if there's only one
    if (lastDists[i] == 0) {
      possibleLetters[i].push(guessChar);
      high = -1;
    }

    //if the value is 2 or above, the symbol corresponds to only two possible values
    else if (lastDists[i] > 1) {
      //if the distance is even, it's the lower bound
      if (lastDists[i] % 2 == 0) {
        low = lastDists[i];
        high = lastDists[i] + 1;
      }
      //if the distance is odd, it's the upper bound
      else {
        low = lastDists[i] - 1;
        high = lastDists[i];
      }
    }
    //console.log(ordinalGuess);

    //loops through each value within range then finds the letters that are that distance away from the target
    for (var j = low; j <= high; j++) {
      if (j <= 12) {
        // console.log("letter " + String.fromCharCode(97 + (Math.abs(ordinalGuess + j) % 26)));
        // console.log("letter " + String.fromCharCode(97 + (Math.abs(ordinalGuess - j + 26) % 26)));
        possibleLetters[i].push(
          String.fromCharCode(97 + (Math.abs(ordinalGuess + j) % 26))
        );
        possibleLetters[i].push(
          String.fromCharCode(97 + (Math.abs(ordinalGuess - j + 26) % 26))
        );
        // console.log("whole shebang: " + possibleLetters[i])
      }
      //if the distance is 13 then there's only one letter
      else {
        possibleLetters[i].push(
          String.fromCharCode(97 + (Math.abs(ordinalGuess + j) % 26))
        );
      }
    }
    while (possibleLetters[i].length < 4) {
      possibleLetters[i].push("");
    }
    console.log(possibleLetters);
  }

  //reset all boxes
  // $("possible-letter").html("");

  //loops through each location and shows the possible letters in that position
  var eachBox = $(".possible-letter-box");
  for (var i = 0; i < 5; i++) {
    var currentBox = eachBox.eq(i);
    var currentSubBox = currentBox.children(".possible-letter");
    for (var j = 0; j < possibleLetters[i].length; j++) {
      currentSubBox.eq(j).html(possibleLetters[i][j]);
      //console.log(possibleLetters[i][j]);
    }
  }
}

// Relabels the letter keys. LAYOUTS is defined in render.js
function setKeyboardLayout(name) {
  $(".letter-key").each(function (i) {
    $(this).text(LAYOUTS[name][i]);
  });
}

function setTargetDaily() {
  //Code this too
  target = targetOptions.getRandomElement(false);
  //alert("today's word is definitely not: " + target);
}

function setTargetEndless() {
  //picks and sets a new target
  target = targetOptions.getRandomElement(true);
  //alert("today's word is definitely not: " + target);
}

// True for a single letter, so key names like "Shift" and "F5" don't count
function isLetter(character) {
  return /^[a-zA-Z]$/.test(character);
}

/*
                                                                                        
                                  ████                                                  
                                  ████                                                  
                                    ██████████████                                      
                                  ██████████████████  ████                              
                                  ████████████████████████                              
                              ███████████████████                                  
                          ████▒▒▒▒████████████████████                                  
                        ██▒▒▒▒▒▒▒▒▒▒████████████████████                                
                      ██▒▒████▒▒▒▒▒▒▒▒▒▒████████████▒▒▒▒██                              
                    ██▒▒████████▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                              
                    ██▒▒████████▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                            
                  ██▒▒▒▒▒▒████▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒████▒▒██                            
                  ██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒████████▒▒██                          
                ██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒████▒▒▒▒▒▒▒▒▒▒████████▒▒██                          
                ██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒████████▒▒▒▒▒▒▒▒▒▒████▒▒▒▒██                          
                ██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒████████▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                          
                ██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒████▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                          
                ██▒▒▒▒▒▒▒▒████▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                            
                  ██▒▒▒▒████████▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                            
                  ██▒▒▒▒████████▒▒▒▒██▒▒▒▒▒▒▒▒████▒▒▒▒▒▒▒▒██                            
                    ██▒▒▒▒████▒▒▒▒██▒▒▒▒▒▒▒▒████████▒▒▒▒██                              
                    ██▒▒▒▒▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒████████▒▒▒▒██                              
                      ██▒▒▒▒▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒████▒▒▒▒██                                
                        ████▒▒▒▒▒▒██▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒██                                  
                            ████████▒▒▒▒▒▒▒▒▒▒▒▒████                                    
                                  ██████████████                                        
                                                                                        
                      ░░                                                              
*/
