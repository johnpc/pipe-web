@settings
Feature: Settings

  Scenario: Playback defaults apply to the next item
    Given pipe is set up with the fixture instance
    When I open "/settings"
    And I choose "Video" in "Default playback mode"
    And I open "/watch/gar4U3n-ILY"
    And I click "Play"
    Then the player phase becomes "playing"
    When I open the player
    Then the video surface is in "video" mode

  Scenario: Clearing watch history
    Given a video is playing
    When I open "/settings"
    Then I see "1 watched"
    When I click "Clear" in the "Watch history" section
    Then I see "No watch history"
