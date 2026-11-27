@playback
Feature: Playback
  Real media plays end to end over the fixture backend: position advances,
  pause holds, play resumes, and the position survives a reload.

  Scenario: Playing a search result starts the mini player and audio advances
    Given pipe is set up with the fixture instance
    When I open "/search"
    And I type "beast" into "Search"
    And I play the first row
    Then the first fixture video is playing
    And the mini player shows "Guess What Age Punched You"
    And playback passes 2 seconds

  Scenario: Pause holds and play resumes
    Given a video is playing
    When I toggle play/pause
    Then the player phase becomes "paused"
    And playback stays paused for 2 seconds
    When I toggle play/pause
    Then the player phase becomes "playing"

  Scenario: The queue and position come back after a reload, paused
    Given a video is playing
    And playback passes 2 seconds
    When I reload the page
    Then the player title is "Guess What Age Punched You"
    And the player phase becomes "paused"
    When I toggle play/pause
    Then the player phase becomes "playing"
    And the player reports no error
    And playback passes 2 seconds

  Scenario: A finished item advances to the next one
    Given pipe is set up with the fixture instance
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"
    And I click "Play all"
    Then the player phase becomes "playing"
    When I seek to the end
    Then the player title is "50 YouTube Legends Fight For $1,000,000"
