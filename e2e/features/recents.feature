@recents
Feature: Watch history

  Scenario: Playing a video records it in Recents and it can be removed
    Given a video is playing
    When I open "/recents"
    Then I see "Guess What Age Punched You"
    When I open the row menu of row 1
    And I click "Remove Guess What Age Punched You from history"
    Then I see "No watch history"
