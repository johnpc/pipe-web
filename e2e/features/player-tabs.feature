@player-tabs
Feature: Player tabs
  The full player has Queue, Up Next, Chapters, Info, Comments and Transcript
  sections for the now-playing video (pipe's PlayerTabsView), so playing a
  video is never a dead end that sends you back to its page.

  Scenario: The tab strip shows every section and each one shows its content
    Given a video is playing
    When I open the player
    Then the player tabs are "Queue, Up Next, Chapters, Info, Comments, Transcript"
    And the player tab "Queue" is selected
    When I click the tab "Chapters"
    Then the player tab "Chapters" is selected
    And the player tab panel shows "Introduction"
    When I click the tab "Comments"
    Then the player tab panel shows "@MrBeast"
    When I click the tab "Up Next"
    Then the player tab panel shows "World’s Largest Dominoes Vs Store"
    When I click the tab "Info"
    Then the player tab panel shows "imagine being chained to a random stranger"
    And the player tab panel shows "Open details page"

  Scenario: Tapping a chapter in the player seeks there
    Given a video is playing
    When I open the player
    And I click the tab "Chapters"
    And I click "Introduction" in the player tab panel
    Then the player phase becomes "playing"

  @phone
  Scenario: The sheet on a phone has the same tabs
    Given a video is playing
    When I open the player
    Then the full player is open
    And the player tabs are "Queue, Up Next, Chapters, Info, Comments, Transcript"
    When I click the tab "Info"
    Then the player tab panel shows "imagine being chained to a random stranger"
    When I click the link "Open details page"
    Then I see "Related"
