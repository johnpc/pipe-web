@playlist
Feature: Playlists

  Scenario: Opening a playlist from search and saving it
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "beast" into "Search"
    And I click the link "MrBeast Best Videos"
    Then I see the "MrBeast Best Videos" screen
    And there is at least one video row
    When I click "Save playlist"
    Then the button "Saved" is pressed
    When I open "/saved"
    Then I see "MrBeast Best Videos"

  Scenario: Play all starts the first playlist video
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "beast" into "Search"
    And I click the link "MrBeast Best Videos"
    And I click "Play all"
    Then the player phase becomes "playing"
    And the queue has 3 items
