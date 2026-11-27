@search
Feature: Search
  Results appear as you type; channels and playlists are listed alongside videos;
  recent searches come back as chips.

  Scenario: Typing a query shows results without submitting
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "beast" into "Search"
    Then I see "Guess What Age Punched You"
    And I see "MrBeast 2"
    And I see "MrBeast Best Videos"

  Scenario: Submitting a search records it in history
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "veritasium" into "Search"
    And I press "Enter"
    And I type "" into "Search"
    Then I see "Recent searches"
    And I see "veritasium"

  Scenario: Suggestions appear while typing and pick a query
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "gue" into "Search"
    Then I see "Guess What Age Punched You"

  Scenario: The empty search screen offers trending channels, not a hardcoded list
    Given pipe is set up with the fixture instance
    When I open "/search"
    Then I see "Channels people are watching"
    And I see "Scump"

  Scenario: Results can be narrowed to channels or videos, or mixed again
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "beast" into "Search"
    Then I see "Guess What Age Punched You"
    And I see "MrBeast 2"
    When I click "Channels"
    Then I see "MrBeast 2"
    And there are 0 video rows
    When I click "Videos"
    Then I see "Guess What Age Punched You"
    And there are no channel rows
    When I click "Playlists"
    Then I see "MrBeast Best Videos"
    And there are 0 video rows
    When I click "All"
    Then I see "Guess What Age Punched You"
    And I see "MrBeast 2"

