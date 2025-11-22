//All Right Reserved to Mythic Services
//https://discord.gg/mythicservices
const { Client, EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const client = new Client({intents: 53608447})
const fs = require("fs")
const config = JSON.parse(fs.readFileSync("./config.json", "utf8"))
const words = JSON.parse(fs.readFileSync("./words.json", "utf8"))

client.on("ready", () => {
    console.log(`Logged in as ${client.user.tag}\nhttps://discord.gg/mythicservices`)
})

process.on("unhandledRejection", (error) => {
    console.log(error)
})
process.on("uncaughtException", (error) => {
    console.log(error)
})

client.on("messageCreate", async (message) => {
  const words = JSON.parse(fs.readFileSync("./words.json", "utf8"))
  if (message.member.roles.cache.has(config.ownerRoleId)) {
    if (message.content.startsWith(`${config.prefix}panel`)) {
      const channel = message.guild.channels.cache.get(message.content.split(" ")[1]?.replace("<#", "").replace(">", "") || message.channel.id)
      const embed = new EmbedBuilder()
      .setColor(config.panelEmbed.color)
      .setDescription(config.panelEmbed.description)
      .setImage(config.panelEmbed.image || null)
      const button = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
        .setLabel('Encrypt')
        .setStyle(ButtonStyle.Secondary)
        .setCustomId("panel")
      )
      await channel.send({embeds: [embed], components: [button]})
      await message.delete()
    } else if (message.content.startsWith(`${config.prefix}add`)) {
      const word = message.content.split(" ")[1]
      const encryptedWord = message.content.split(" ")[2]
      if (!word || !encryptedWord) {
        return await message.reply(`❌ ${config.prefix}add <word> <encryption>`)
      }
      words[word] = encryptedWord
      fs.writeFileSync("./words.json", JSON.stringify(words, null, 2), "utf8")
      await message.reply(`Done added the word \`${word}\` with encryption \`${encryptedWord}\``)
    } else if (message.content.startsWith(`${config.prefix}remove`)) {
      const word = message.content.split(" ")[1]
      if (!word) {
        return await message.reply(`❌ ${config.prefix}remove <word>`)
      }
      if (!words[word]) {
        return await message.reply(`❌ \`${word}\` isn't found in encrypted words list.`)
      }
      delete words[word]
      fs.writeFileSync("./words.json", JSON.stringify(words, null, 2), "utf8")
      await message.reply(`Done remove the word \`${word}\` from encrypted words list.`)
    } if (message.content.startsWith(`${config.prefix}words`)) {
      const wordsList = Object.keys(words).map((word) => `- **${word}** => \`${words[word]}\``).join("\n")
      await message.reply(`## Encrypted Words List:\n${wordsList}`)
    } else if (message.content.startsWith(`${config.prefix}help`)) {
      const embed = new EmbedBuilder()
        .setDescription(`## Commands List:\n- **${config.prefix}panel <channel (Optional)>**\n-# Send encryption text panel.\nEX: ${config.prefix}panel <#${message.channel.id}>\n\n- **${config.prefix}add <word> <encryption>**\n-# Add a word to encrypted words list.\nEX: ${config.prefix}add Mythic Myth1c\n\n- **${config.prefix}remove <word>**\n-# Remove a word from encrypted words list.\nEX: ${config.prefix}remove Mythic\n\n- **${config.prefix}words**\n-# Show encrypted words list`)
      .setColor(config.panelEmbed.color)
        .setImage(config.panelEmbed.image || null)
      .setFooter({text: `© Mythic Services | All Rights Reserved`})
      await message.reply({embeds: [embed]})
    }
  }
})

client.on('interactionCreate', async (interaction) => {
  const words = JSON.parse(fs.readFileSync("./words.json", "utf8"))
  if (interaction.isButton()) {
    if (interaction.customId === "panel") {
      const modal = new ModalBuilder()
      .setCustomId('modal')
      .setTitle('Encrypt Your Text')
      .addComponents(
        new ActionRowBuilder()
        .addComponents(
          new TextInputBuilder()
          .setCustomId('text')
          .setLabel('Text:')
          .setStyle(TextInputStyle.Paragraph)
          .setPlaceholder('Write your text here')
          .setRequired(true)
        )
      )
      await interaction.showModal(modal)
    }
  } if (interaction.isModalSubmit()) {
    if (interaction.customId === "modal") {
      const text = interaction.fields.getTextInputValue('text').split(" ")
      let encryptedText = ""
      text.forEach(async (word) => {
        if (words[word]) {
          encryptedText += ` ${words[word]}`
        } else {
          encryptedText += ` ${word}`
        }
      })
      await interaction.reply({content: encryptedText, ephemeral: true})
    }
  }
})

client.login(config.botToken)