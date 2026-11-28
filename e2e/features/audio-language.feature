@audio-language
Feature: Audio language
  Dubbed videos play in the preferred language (English by default). The player
  offers the item's other tracks; choosing one reloads the item in place.

  Scenario: A dubbed video offers its languages and switches to Spanish in place
    Given a video is playing
    When I open the player
    Then the "Audio language" select offers "English" and "Spanish"
    When I choose "Spanish" in "Audio language"
    Then the player phase becomes "playing"
    And the audio language playing is "es"

  Scenario: The preferred audio language applies to the next play
    Given pipe is set up with the fixture instance
    When I open "/settings"
    And I choose "Spanish" in "Preferred audio language"
    And I open "/watch/gar4U3n-ILY"
    And I click "Play"
    Then the player phase becomes "playing"
    And the audio language playing is "es"
