// Game state
let gameState = {
    items: [],
    clues: [],
    wandFound: false,
    spellBookFound: false,
    riddleSolved: false,
    chestUnlocked: false,
    potionIngredients: [],
    doorUnlocked: false,
    progress: 0
};

// Spells and their effects
const spells = {
    'alohomora': {
        name: 'Alohomora',
        description: 'Unlocks the chest!',
        target: 'chest',
        required: ['wand']
    },
    'lumos': {
        name: 'Lumos',
        description: 'Lights up the dark corner!',
        target: 'bookshelf',
        required: ['wand']
    },
    'revelio': {
        name: 'Revelio',
        description: 'Reveals hidden secrets!',
        target: 'portrait',
        required: ['wand']
    }
};

// Riddle for the portrait
const riddle = {
    question: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
    answer: 'echo',
    clue: 'Think of what bounces back at you in mountains...'
};

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const objects = document.querySelectorAll('.object');
    const castSpellBtn = document.getElementById('cast-spell-btn');
    const spellInput = document.getElementById('spell-input');
    const submitRiddle = document.getElementById('submit-riddle');
    const riddleAnswer = document.getElementById('riddle-answer');

    // Start button
    startBtn.addEventListener('click', () => {
        startScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        updateProgress();
    });

    // Object click handlers
    objects.forEach(obj => {
        obj.addEventListener('click', () => {
            if (obj.classList.contains('used')) return;
            const item = obj.getAttribute('data-item');
            handleObjectClick(obj, item);
        });
    });

    // Spell casting
    castSpellBtn.addEventListener('click', () => {
        const spellName = spellInput.value.toLowerCase().trim();
        castSpell(spellName);
    });

    spellInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const spellName = spellInput.value.toLowerCase().trim();
            castSpell(spellName);
        }
    });

    // Riddle submission
    submitRiddle.addEventListener('click', () => {
        checkRiddleAnswer();
    });

    riddleAnswer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkRiddleAnswer();
        }
    });
});

function handleObjectClick(object, item) {
    switch(item) {
        case 'cauldron':
            handleCauldron(object);
            break;
        case 'bookshelf':
            handleBookshelf(object);
            break;
        case 'portrait':
            handlePortrait(object);
            break;
        case 'chest':
            handleChest(object);
            break;
        case 'potions':
            handlePotions(object);
            break;
        case 'blackboard':
            handleBlackboard(object);
            break;
        case 'door':
            handleDoor(object);
            break;
        case 'wand':
            handleWand(object);
            break;
    }
}

function handleCauldron(object) {
    if (!gameState.wandFound) {
        showMessage('The cauldron is empty and cold. You need a wand to brew potions!', () => {
            object.classList.add('used');
        });
        return;
    }

    if (gameState.potionIngredients.length < 3) {
        showMessage('You need to collect potion ingredients first! Check the potion shelf and other places.', () => {});
        return;
    }

    if (gameState.potionIngredients.length === 3 && !gameState.items.includes('✨ Unlocking Potion')) {
        gameState.items.push('✨ Unlocking Potion');
        updateInventory();
        addClue('You brewed an Unlocking Potion! This might help with the door...');
        showMessage('✨ You successfully brewed an Unlocking Potion! The liquid glows with a golden light.', () => {
            object.classList.add('found');
            object.classList.add('used');
        });
        updateProgress();
    } else {
        showMessage('You already have the potion! Try using it on the door.', () => {});
    }
}

function handleBookshelf(object) {
    if (!gameState.wandFound) {
        showMessage('The bookshelf is too dark to see. You need light! Try casting Lumos with a wand.', () => {
            addClue('The bookshelf needs light - maybe a spell can help?');
        });
        return;
    }

    if (!gameState.spellBookFound) {
        gameState.spellBookFound = true;
        gameState.items.push('📖 Ancient Spell Book');
        updateInventory();
        addClue('Found an Ancient Spell Book! It contains: Alohomora, Lumos, Revelio');
        showMessage('📖 You found an Ancient Spell Book! It contains useful spells:\n\n• Alohomora - Unlocks things\n• Lumos - Creates light\n• Revelio - Reveals secrets', () => {
            object.classList.add('found');
            object.classList.add('used');
            document.getElementById('spell-section').classList.remove('hidden');
        });
        updateProgress();
    } else {
        showMessage('You\'ve already taken the spell book from here.', () => {});
    }
}

function handlePortrait(object) {
    if (!gameState.wandFound) {
        showMessage('The portrait shows a wizard who seems to be sleeping. Nothing happens when you touch it.', () => {
            addClue('The portrait might need magic to wake up...');
        });
        return;
    }

    if (!gameState.riddleSolved) {
        // Show riddle
        document.getElementById('riddle-section').classList.remove('hidden');
        document.getElementById('riddle-text').textContent = riddle.question;
        showMessage('🖼️ The portrait wakes up! "Answer my riddle, young wizard, and I shall grant you passage to hidden knowledge!"', () => {
            object.classList.add('found');
        });
    } else {
        showMessage('The portrait smiles at you. "Well done! You have proven yourself worthy."', () => {});
    }
}

function handleChest(object) {
    if (!gameState.chestUnlocked) {
        showMessage('The chest is locked with a magical lock. You need to cast Alohomora to unlock it!', () => {
            addClue('The chest needs the unlocking spell - Alohomora!');
        });
        return;
    }

    if (!gameState.items.includes('🔑 Golden Key')) {
        gameState.items.push('🔑 Golden Key');
        updateInventory();
        addClue('Found the Golden Key! This might unlock the classroom door!');
        showMessage('✨ You found a Golden Key inside the chest! This must be the key to escape!', () => {
            object.classList.add('found');
            object.classList.add('used');
        });
        updateProgress();
    } else {
        showMessage('The chest is empty. You already took the key.', () => {});
    }
}

function handlePotions(object) {
    const ingredients = ['🌿 Mandrake Root', '⚡ Dragon Scale', '💎 Moonstone'];
    const missing = ingredients.filter(ing => !gameState.potionIngredients.includes(ing));

    if (missing.length > 0) {
        const found = ingredients.find(ing => !gameState.potionIngredients.includes(ing));
        if (found) {
            gameState.potionIngredients.push(found);
            gameState.items.push(found);
            updateInventory();
            addClue(`Found ${found}! You need 3 ingredients to brew the potion.`);
            showMessage(`✨ You found ${found}! Collect all 3 ingredients to brew the Unlocking Potion.`, () => {
                if (gameState.potionIngredients.length === 3) {
                    object.classList.add('found');
                }
            });
            updateProgress();
        }
    } else {
        showMessage('You\'ve collected all the potion ingredients! Now brew them in the cauldron.', () => {});
    }
}

function handleBlackboard(object) {
    const clues = [
        'Clue 1: "The wand chooses the wizard" - Look for where wands rest.',
        'Clue 2: "Light reveals what darkness hides" - Cast Lumos where it\'s dark.',
        'Clue 3: "Echoes in empty halls" - Answer the portrait\'s riddle.',
        'Clue 4: "Three ingredients make one" - Collect from the potion shelf.',
        'Clue 5: "Unlock what is locked" - Use Alohomora on the chest.'
    ];

    const clueIndex = Math.min(gameState.clues.length, clues.length - 1);
    const clue = clues[clueIndex];
    
    addClue(clue);
    showMessage(`📝 The blackboard shows: "${clue}"`, () => {
        object.classList.add('used');
    });
}

function handleDoor(object) {
    if (!gameState.items.includes('🔑 Golden Key') && !gameState.items.includes('✨ Unlocking Potion')) {
        showMessage('🚪 The door is magically sealed. You need either the Golden Key or an Unlocking Potion to escape!', () => {
            addClue('The door needs either a key or a special potion to unlock.');
        });
        return;
    }

    if (gameState.doorUnlocked) {
        showMessage('The door is already unlocked!', () => {});
        return;
    }

    gameState.doorUnlocked = true;
    showMessage('🔓 The door unlocks! You\'ve successfully escaped Professor Snape\'s Potions Classroom!', () => {
        endGame();
    });
}

function handleWand(object) {
    if (!gameState.wandFound) {
        gameState.wandFound = true;
        gameState.items.push('🪄 Magic Wand');
        updateInventory();
        addClue('Found a Magic Wand! Now you can cast spells!');
        showMessage('🪄 You found a Magic Wand! "The wand chooses the wizard" - and it has chosen you! You can now cast spells.', () => {
            object.classList.add('found');
            object.classList.add('used');
        });
        updateProgress();
    } else {
        showMessage('You already have a wand.', () => {});
    }
}

function castSpell(spellName) {
    const spell = spells[spellName];
    const spellInput = document.getElementById('spell-input');

    if (!spell) {
        showMessage('❌ That spell doesn\'t work here, or you mispronounced it. Try: Alohomora, Lumos, or Revelio', () => {});
        spellInput.value = '';
        return;
    }

    // Check if wand is required
    if (spell.required.includes('wand') && !gameState.wandFound) {
        showMessage('❌ You need a wand to cast spells! Find one first.', () => {});
        spellInput.value = '';
        return;
    }

    // Execute spell effects
    switch(spellName) {
        case 'alohomora':
            if (gameState.chestUnlocked) {
                showMessage('The chest is already unlocked!', () => {});
            } else {
                gameState.chestUnlocked = true;
                addClue('Casted Alohomora! The chest is now unlocked.');
                showMessage('✨ Alohomora! The chest clicks open!', () => {
                    document.getElementById('chest').classList.add('found');
                });
                updateProgress();
            }
            break;

        case 'lumos':
            if (gameState.spellBookFound) {
                showMessage('The bookshelf is already lit. You found the spell book earlier.', () => {});
            } else {
                addClue('Casted Lumos! The bookshelf is now lit - you can search it.');
                showMessage('✨ Lumos! The bookshelf lights up, revealing an Ancient Spell Book!', () => {
                    document.getElementById('bookshelf').classList.remove('used');
                    handleBookshelf(document.getElementById('bookshelf'));
                });
                updateProgress();
            }
            break;

        case 'revelio':
            if (gameState.riddleSolved) {
                showMessage('The portrait has already revealed its secret.', () => {});
            } else {
                addClue('Casted Revelio! The portrait is now awake and ready for your riddle answer.');
                showMessage('✨ Revelio! The portrait wakes up and looks at you expectantly!', () => {
                    document.getElementById('portrait').classList.remove('used');
                    handlePortrait(document.getElementById('portrait'));
                });
                updateProgress();
            }
            break;
    }

    spellInput.value = '';
}

function checkRiddleAnswer() {
    const answer = document.getElementById('riddle-answer').value.toLowerCase().trim();
    
    if (answer === riddle.answer) {
        gameState.riddleSolved = true;
        gameState.items.push('📜 Riddle Scroll');
        updateInventory();
        addClue('Solved the riddle! The portrait revealed a hidden scroll.');
        document.getElementById('riddle-section').classList.add('hidden');
        showMessage('🎉 Correct! "An echo!" The portrait smiles and reveals a hidden scroll with ancient knowledge.', () => {
            document.getElementById('portrait').classList.add('found');
            updateProgress();
        });
    } else {
        showMessage('❌ That\'s not quite right. Think about what bounces back at you...', () => {});
        document.getElementById('riddle-answer').value = '';
    }
}

function addClue(clue) {
    if (!gameState.clues.includes(clue)) {
        gameState.clues.push(clue);
        updateCluesDisplay();
    }
}

function updateCluesDisplay() {
    const cluesList = document.getElementById('clues-list');
    cluesList.innerHTML = '';
    gameState.clues.forEach((clue, index) => {
        const clueDiv = document.createElement('div');
        clueDiv.textContent = `${index + 1}. ${clue}`;
        clueDiv.style.marginBottom = '5px';
        cluesList.appendChild(clueDiv);
    });
}

function updateInventory() {
    const itemsContainer = document.getElementById('items');
    itemsContainer.innerHTML = '';
    gameState.items.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';
        itemDiv.textContent = item;
        itemsContainer.appendChild(itemDiv);
    });
}

function updateProgress() {
    const progressText = document.getElementById('progress-text');
    const totalSteps = 7; // wand, spellbook, riddle, chest unlock, key, potion, door
    let completed = 0;

    if (gameState.wandFound) completed++;
    if (gameState.spellBookFound) completed++;
    if (gameState.riddleSolved) completed++;
    if (gameState.chestUnlocked) completed++;
    if (gameState.items.includes('🔑 Golden Key')) completed++;
    if (gameState.items.includes('✨ Unlocking Potion')) completed++;
    if (gameState.doorUnlocked) completed++;

    const percentage = Math.round((completed / totalSteps) * 100);
    progressText.textContent = `Progress: ${percentage}% - ${completed}/${totalSteps} objectives completed`;
}

function showMessage(text, callback) {
    const messageBox = document.getElementById('message-box');
    messageBox.innerHTML = `<p>${text}</p><button onclick="closeMessage()">OK</button>`;
    messageBox.classList.remove('hidden');
    
    // Store callback for when message is closed
    window.closeMessage = () => {
        messageBox.classList.add('hidden');
        if (callback) callback();
    };
}

function endGame() {
    const gameScreen = document.getElementById('game-screen');
    const endScreen = document.getElementById('end-screen');
    
    // Hide game screen
    gameScreen.classList.add('hidden');
    
    // Show end screen with balloon
    endScreen.classList.remove('hidden');
    
    // Reset balloon position for animation
    const balloonContainer = document.getElementById('balloon-container');
    balloonContainer.style.animation = 'none';
    setTimeout(() => {
        balloonContainer.style.animation = 'moveUp 15s linear infinite';
    }, 10);
}
