function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu(QUIZ_CONFIG.MENU_NAME)
    .addItem(QUIZ_CONFIG.MENU_ACTION_GENERATE, 'generateQuizPresentation')
    .addItem(QUIZ_CONFIG.MENU_ACTION_REFRESH_STANDINGS, 'refreshStandingsSlides')
    .addItem(QUIZ_CONFIG.MENU_ACTION_LINK_PRESENTATION, 'linkStandingsPresentation')
    .addToUi();
}

function generateQuizPresentation() {
  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var parsed = QuizParser.parseSpreadsheet(spreadsheet);
    var result = QuizSlidesService.createPresentation(parsed, spreadsheet);

    SpreadsheetApp.getUi().alert(
      'Presentation created.\n' +
      'Rounds: ' + parsed.rounds.length + '\n' +
      'Filled topic slides: ' + result.stats.topicSlides + '\n' +
      'Filled question slides: ' + result.stats.questionSlides + '\n' +
      'Filled answer slides: ' + result.stats.answerSlides + '\n' +
      'Standings slides: ' + result.stats.standingsSlides + '\n' +
      'Beer bonus question slides: ' + result.stats.beerBonusQuestionSlides + '\n' +
      'Beer bonus answer slides: ' + result.stats.beerBonusAnswerSlides + '\n' +
      'Risk topics: ' + result.stats.riskTopicCount + '\n' +
      'Risk question slides: ' + result.stats.riskQuestionSlides + '\n' +
      'Risk answer slides: ' + result.stats.riskAnswerSlides + '\n' +
      'Total slides: ' + result.presentation.getSlides().length + '\n\n' +
      result.presentation.getUrl()
    );
  } catch (error) {
    SpreadsheetApp.getUi().alert('Generation failed:\n' + error.message);
    throw error;
  }
}

function refreshStandingsSlides() {
  try {
    var result = QuizSlidesService.refreshStandingsSlides();

    SpreadsheetApp.getActiveSpreadsheet().toast(
      'Updated ' + result.slideCount + ' standings slide(s)' +
        (result.rediscovered ? ' (slides were re-detected in the presentation)' : '') + '.',
      'Standings refreshed',
      8
    );
  } catch (error) {
    SpreadsheetApp.getUi().alert('Standings refresh failed:\n' + error.message);
    throw error;
  }
}

function linkStandingsPresentation() {
  var ui = SpreadsheetApp.getUi();
  var response = ui.prompt(
    QUIZ_CONFIG.MENU_ACTION_LINK_PRESENTATION,
    'Paste the URL of the presentation whose standings slides should be refreshed:',
    ui.ButtonSet.OK_CANCEL
  );

  if (response.getSelectedButton() !== ui.Button.OK) {
    return;
  }

  try {
    var result = QuizSlidesService.linkStandingsPresentation(response.getResponseText());

    ui.alert(
      'Presentation linked.\n' +
      'Standings slides found: ' + result.slideCount + '\n\n' +
      result.presentation.getUrl() + '\n\n' +
      'Now run ' + QUIZ_CONFIG.MENU_ACTION_REFRESH_STANDINGS + '.'
    );
  } catch (error) {
    ui.alert('Linking failed:\n' + error.message);
    throw error;
  }
}
